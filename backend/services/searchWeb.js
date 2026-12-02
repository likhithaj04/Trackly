const Groq = require("groq-sdk");
const { tavily } = require("@tavily/core");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

// simple cache so we don't search the same company + role again
const searchCache = {};

// search the web using tavily
async function searchWeb(company, role) {
  const cacheKey = company.trim().toLowerCase() + "-" + role.trim().toLowerCase();

  if (searchCache[cacheKey]) {
    console.log("using cached search results");
    return searchCache[cacheKey];
  }

  try {
    const res1 = await tvly.search(`${company} ${role} interview experience questions`, {
      maxResults: 4,
      searchDepth: "basic",
    });

    const res2 = await tvly.search(`${company} ${role} interview rounds process`, {
      maxResults: 4,
      searchDepth: "basic",
    });

    // combine both results
    const allResults = [...res1.results, ...res2.results];

    // remove duplicate urls
    const uniqueResults = [];
    const seenUrls = [];
    for (const item of allResults) {
      if (!seenUrls.includes(item.url)) {
        seenUrls.push(item.url);
        uniqueResults.push(item);
      }
    }

    // keep only 6 and cut the content so tokens stay low
    const sources = uniqueResults.slice(0, 6).map((item) => ({
      title: item.title,
      url: item.url,
      content: item.content.slice(0, 700),
    }));

    searchCache[cacheKey] = sources;
    return sources;
  } catch (err) {
    // if search fails, continue without sources
    console.error("Tavily error:", err.message);
    return [];
  }
}

async function getInsights(company, role, summary) {
  try {
    console.log("reaching here");

    // step 1: get sources from the web
    const sources = await searchWeb(company, role);

    // step 2: turn sources into text for the prompt
    let sourcesText = "NO SOURCES FOUND";
    if (sources.length > 0) {
      sourcesText = sources
        .map((s, i) => `[${i + 1}] ${s.title}\n${s.url}\n${s.content}`)
        .join("\n\n");
    }

    // step 3: ask groq (no browser_search tool anymore)
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: `
            You are Trackly's Interview Intelligence Assistant.
            Create personalized interview preparation guides.

            Rules:
            - Use ONLY the provided sources for reported experiences and questions.
            - Never invent interview experiences or questions.
            - Clearly separate reported questions from AI-predicted questions.
            - Include the source URL for reported items.
            - If sources are not enough, say so.
          `,
        },
        {
          role: "user",
          content: `
            Prepare a detailed interview intelligence report.

            COMPANY: ${company}
            ROLE: ${role}

            JOB DESCRIPTION:
            ${summary.slice(0, 2000)}

            SOURCES:
            ${sourcesText}

            Tasks:
            1. Summarize the interview process and candidate experiences from the sources.
            2. List reported questions (technical, coding, project-based, HR).
            3. Compare the job description with the reported questions.
            4. Generate 10 AI-predicted questions (label them clearly, they are NOT verified).
            5. Give a preparation strategy and checklist.
            6. List the source links used.

            Use Markdown with these headings:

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
          `,
        },
      ],
      temperature: 0.3,
      max_completion_tokens: 2500,
      reasoning_effort: "low",
      stream: false,
    });

    const insights = response.choices[0].message.content;
    console.log("insights", insights);

    return insights;
  } catch (err) {
    console.error("Groq error:", err.status, err.message);

    // we can't use res here, so we throw and let the route handle it
    if (err.status === 429) {
      const error = new Error("The AI service is busy right now. Please try again in a minute.");
      error.status = 429;
      error.retryAfter = Number(err.headers?.["retry-after"]) || 60;
      throw error;
    }

    if (err.name === "APIConnectionTimeoutError") {
      const error = new Error("The AI service took too long to respond.");
      error.status = 504;
      throw error;
    }

    const error = new Error("Couldn't generate insights. Please try again.");
    error.status = 502;
    throw error;
  }
}

module.exports = getInsights;