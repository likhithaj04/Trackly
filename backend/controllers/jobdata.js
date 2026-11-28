const Job=require('../model/jobSchema')
const axios=require('axios');
const pdfparse = require("pdf-parse");
const multer=require('multer')
const mongoose=require('mongoose')
const fs = require("fs");
const { cloudinary } = require('../cloudconfig'); // adjust path if needed
const job = require('../model/jobSchema');
const ReportCache=require('../model/reportCache')
const crypto = require('crypto');
const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

module.exports.addJobData = async (req, res) => {
  console.log("Reached add job route");
  
  const { company, role, summary } = req.body;

  if (!req.file) return res.status(400).send("No file attached");

  // Parse PDF once, upfront
  const pdfData = await pdfparse(req.file.buffer);
  const resumeText = (pdfData.text || '').slice(0, 3000);

  // Hash the file to use as a stable Cloudinary public_id
  const fileHash = crypto
    .createHash('md5')
    .update(req.file.buffer)
    .digest('hex');

  // Run AI call and Cloudinary upload in parallel
  const [outreach, uploadResult] = await Promise.all([

    // AI call — now via groq-sdk
    groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: "You write concise, personalized job outreach messages." },
        {
          role: "user",
          content: `
You must ONLY use information explicitly found in the resume below.

Task:
1. Extract 1–2 real skills or projects mentioned in the resume.
2. Use ONLY those extracted details to write a short outreach message.

Resume:
${resumeText}

Job Details:
Company: ${company}
Role:${role}
Summary: ${summary}

Strict Rules:
- DO NOT assume or invent skills (e.g., MERN, React) unless they appear in the resume
- DO NOT use generic praise (e.g., "impressive background", "strong profile")
- DO NOT repeat the full resume
- Use exactly 1–2 specific skills or projects from the resume
- Keep it under 80 words
- Make it sound natural and human

Output:
Only return the final outreach message. No explanations.
`
        }
      ]
    }),

    // Cloudinary upload — using hash as public_id prevents duplicate uploads
    new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'TRACKLY',
          resource_type: 'raw',
          format: 'pdf',
          public_id: fileHash,
          overwrite: false,
        },
        (error, result) => error ? reject(error) : resolve(result)
      );
      stream.end(req.file.buffer);
    })
  ]);

  const message = outreach.choices[0].message.content;
  const resumeUrl = uploadResult.secure_url;

  const job = new Job({
    company, role, summary,
    outreachmsg: message,
    resumeUrl,
    user: req.user.id
  });
  await job.save();

  res.send({ success: true, outreachmsg: message, resumeUrl });
};

//add job

module.exports.jobs = async (req, res) => {
  console.log("all job route");
  
  if (!req.user) {
    return res.status(401).send({
      success: false,
      message: "Unauthorized"
    });
  }

  const job = await Job.find({
    user: req.user.id
  });

  res.send({
    success: true,
    data: job
  });
};




//Report
const REPORT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours — tune to your liking

function hashJobs(jobs) {
  // Stable fingerprint of the job list — any change busts the cache
  const stable = jobs.map(j => ({
    id: j._id.toString(),
    status: j.status,
    appliedAt: j.appliedAt?.toISOString(),
    statusDate: j.statusDate?.toISOString(),
  }));
  return crypto
    .createHash('md5')
    .update(JSON.stringify(stable))
    .digest('hex');
}
module.exports.report = async (req, res) => {

  const jobs = await Job.find({ user: req.user.id });

  if (!jobs || jobs.length === 0) {
    return res.status(404).json({ success: false, message: 'No jobs found' });
  }

  const currentHash = hashJobs(jobs);
  const now = Date.now();

  // Check cache
  const cached = await ReportCache.findOne({ user: req.user.id });

  if (cached) {
    const isFresh = now - cached.generatedAt.getTime() < REPORT_TTL_MS;
    const isUnchanged = cached.jobsHash === currentHash;

    if (isFresh && isUnchanged) {
      return res.json({ success: true, report: cached.report, fromCache: true });
    }
  }

  // Cache miss or stale/changed — call AI
  const cleanedJobs = jobs.map(job => ({
    company: job.company,
    role: job.role,
    status: job.status,
    appliedDate: job.appliedAt,
    interviewDate: job.statusDate,
  }));

  const response = await groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    messages: [
      { role: 'system', content: 'You are a helpful career assistant.' },
      {
        role: 'user',
        content: `You are an intelligent career tracking assistant.

Analyze the following user job application data and generate a professional weekly report.

The report must include:

1. Total applications
2. Status breakdown
3. Recent activity summary
4. Upcoming interviews or assessments
5. Insights and observations
6. Suggestions for improvement
7. Motivational closing summary

Keep the report:
- concise
- professional
- supportive
- easy to read

Return response in markdown format.

Job Data:
${JSON.stringify(cleanedJobs, null, 2)}
`
      }
    ],
    temperature: 0.7,
  });

  const report = response.choices[0].message.content;

  // Upsert cache
  await ReportCache.findOneAndUpdate(
    { user: req.user.id },
    { report, jobsHash: currentHash, generatedAt: new Date() },
    { upsert: true, new: true }
  );

  res.json({ success: true, report, fromCache: false });
};




module.exports.editstatus=async(req,res)=>{

   const { status, statusDate } = req.body;
    const { id } = req.params;

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      {
        status,
        statusDate,
      },
      {
        returnDocument: "after",
      }
    );
// console.log("updatedjjobs",updatedJob);

    res.status(200).json({
      success: true,
      data: updatedJob,
    });
}




//stats count
const statsCache = new Map(); // userId -> { data, expiresAt }
const STATS_TTL = 5 * 60 * 1000; // 5 minutes

module.exports.stats = async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);

  // const userId = req.user.id;
  const cached = statsCache.get(userId);

 
  if (cached && Date.now() < cached.expiresAt) {
    return res.json({ ...cached.data, fromCache: true });
  }

  const [result] = await Job.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        applicationCount: { $sum: 1 },
        interviewCount:   { $sum: { $cond: [{ $eq: ["$status", "interview"]  }, 1, 0] } },
        rejectCount:      { $sum: { $cond: [{ $eq: ["$status", "rejected"]   }, 1, 0] } },
        assessCount:      { $sum: { $cond: [{ $eq: ["$status", "assessment"] }, 1, 0] } },
        interviewedCount: { $sum: { $cond: [{ $eq: ["$status", "interviewd"] }, 1, 0] } },
        jobCount:         { $sum: { $cond: [{ $eq: ["$status", "joboffer"]   }, 1, 0] } },
      }
    }
  ]);

  const stats = result ?? {
    applicationCount: 0, interviewCount: 0, rejectCount: 0,
    assessCount: 0, interviewedCount: 0, jobCount: 0
  };
  delete stats._id;

  statsCache.set(userId, { data: stats, expiresAt: Date.now() + STATS_TTL });
  res.json(stats);
};


module.exports.interview=async(req,res)=>{
try{
    const jobs = await Job.find(
      { 
        user: req.user.id,
        status:"interview",
        statusDate:{$gt:new Date()},
      });
      
// console.log(jobs);
    
   res.send(jobs)

    }
    catch(err){
      res.send(err)
    }
}

module.exports.insights=async(req,res)=>{
  try{
    
    const {company,role,summary}= req.body;
    const response = await groq.chat.completions.create({
  model: 'openai/gpt-oss-20b',
  messages: [
    {
      role: 'system',
      content: `You are an expert technical interviewer and career coach.
      You help job candidates prepare for company-specific job interviews.
      Your recommendations must be practical, relevant to the given job description,
      and tailored to the role and company.`
    },
    {
      role: 'user',
      content: `
      Analyze the following job opportunity and create a personalized interview preparation guide.

      Company: ${company}
      Role: ${role}
      Job Description: ${summary}

      Generate the following sections:

      1. **Company Overview**
         - Briefly explain what the company does.
         - Mention relevant products, services, or industry.
         - If you don't have reliable information, clearly state that.

      2. **Role Analysis**
         - Explain what this role involves.
         - Identify the key responsibilities.
         - Identify the most important technical skills required.

      3. **Technical Interview Preparation**
         - Generate 10 likely technical interview questions based on the job description.
         - Include conceptual and practical questions.
         - Provide concise but clear answers to each question.
         - Prioritize the technologies and skills explicitly mentioned in the JD.

      4. **Practical Coding Questions**
         - Suggest 5 coding or problem-solving questions relevant to the role.
         - Include the topic or concept being tested.

      5. **Project-Based Questions**
         - Suggest 5 questions an interviewer might ask about projects relevant to this role.
         - Include questions about technical decisions, challenges, and implementation.

      6. **HR and Behavioral Questions**
         - Generate 5 relevant HR questions.
         - Include guidance on how to structure strong answers.

      7. **Important Topics to Revise**
         - List the most important concepts and technologies to revise.
         - Prioritize them as High, Medium, or Low.

      8. **Preparation Strategy**
         - Provide a practical preparation checklist.
         - Suggest what to study first based on the JD.

      Important instructions:
      - Avoid generic interview questions wherever possible.
      - Do not invent company-specific interview experiences or claim questions are guaranteed to be asked.
      - Distinguish between JD-based predictions and verified company information.
      - Keep answers beginner-friendly but technically accurate.
      - Use Markdown formatting.
      - Make the output structured, concise, and easy to navigate.
      `
    }
  ],
  temperature: 0.7,
});

  const report = response.choices[0].message.content;


  console.log(report);
  
     
  }catch(err){
    console.log(err);
    
  }
}