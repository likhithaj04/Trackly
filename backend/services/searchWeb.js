const Groq = require("groq-sdk");

const groq = new Groq( {apiKey:process.env.GROQ_API_KEY});

 async function getInsights(company,role,summary) {
    try{
console.log("reaching here");

  const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",

      messages: [
        {
          role: "system",
          content: `
            You are Trackly's Interview Intelligence Assistant.

            Your job is to research real-world interview experiences
            and create personalized interview preparation guides.

            You have access to web search.

            Always search the web for relevant information before
            generating the interview report.

            Prioritize:
            1. Actual candidate interview experiences.
            2. Previously reported interview questions.
            3. Technical interview rounds.
            4. HR interview experiences.
            5. Company-specific hiring patterns.

            Never invent interview experiences or questions.
            Clearly distinguish reported questions from predicted questions.
            Include source URLs wherever available.
            If reliable information is unavailable, say so.
          `
        },
        {
          role: "user",
          content: `
            Prepare a detailed interview intelligence report
            for the following job opportunity.

            COMPANY: ${company}
            ROLE: ${role}

            JOB DESCRIPTION:
            ${summary}

            RESEARCH TASKS:

            1. COMPANY RESEARCH
            Search for information about the company and its
            interview process for this particular role.

            2. PREVIOUS INTERVIEW EXPERIENCES
            Search public websites, candidate reviews, Reddit,
            Glassdoor, AmbitionBox and interview discussion forums.

            Look specifically for:
            - Candidate interview experiences.
            - Questions asked in previous interviews.
            - Number and type of interview rounds.
            - Technical and HR questions.
            - Difficulty level.
            - Hiring process insights.

            3. REPORTED INTERVIEW QUESTIONS
            Collect questions that candidates have actually
            reported being asked.

            Categorize them into:
            - Technical questions.
            - Coding questions.
            - Project-based questions.
            - HR questions.

            4. JOB DESCRIPTION ANALYSIS
            Identify important skills, technologies and concepts
            from the provided job description.

            Compare them with the questions reported by candidates.

            5. PREDICTED INTERVIEW QUESTIONS
            Generate 10 additional likely questions based on
            the role and job description.

            Clearly label these as AI-predicted questions,
            not verified company interview questions.

            6. PREPARATION STRATEGY
            Provide:
            - Important topics to revise.
            - Coding concepts to practice.
            - Technologies to focus on.
            - Practical preparation checklist.

            7. SOURCE REFERENCES
            Provide links to the websites and discussions
            used during research.

            OUTPUT FORMAT:

            Use structured Markdown with these headings:

            # Company Overview
            # Previous Candidate Experiences
            # Reported Interview Questions
            # Technical Preparation
            # Coding Questions
            # Project-Based Questions
            # HR Questions
            # Predicted Questions
            # Preparation Checklist
            # Research Sources

            IMPORTANT:
            Do not claim that predicted questions were actually asked.
            Do not fabricate candidate reviews or company information.
            Prefer recent and role-specific experiences.
            If you find experiences for a different role, label them clearly.
          `
        }
      ],

      tools: [
        {
          type: "browser_search"
        }
      ],

      tool_choice: "required",
      temperature: 1,
      max_completion_tokens: 6000,
      reasoning_effort: "low",
      stream: false
    });

    const insights = response.choices[0].message.content;
    console.log("insights",insights);
    
return insights;

  } catch (err) {
    console.error("Groq error:", err.status, err.message);

    if (err.status === 429) {
      const retryAfter = Number(err.headers?.["retry-after"]) || 60;
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        message: "The AI service is busy right now. Please try again in a minute.",
        retryAfter,
      });
    }

    if (err.name === "APIConnectionTimeoutError") {
      return res.status(504).json({ message: "The AI service took too long to respond." });
    }

    return res.status(502).json({ message: "Couldn't generate insights. Please try again." });
  
    
  }
};

module.exports =getInsights