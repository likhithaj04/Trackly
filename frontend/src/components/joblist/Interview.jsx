import React, { useEffect, useRef, useState } from "react";
import api from "../../utils/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// tailwind styles for every markdown element (no typography plugin needed)
const markdownStyles = {
  h1: ({ children }) => (
    <h1 className="text-2xl font-bold text-indigo-900 mt-6 mb-3">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl font-semibold text-indigo-900 mt-6 mb-3 pb-2 border-b border-purple-200">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg font-semibold text-slate-800 mt-5 mb-2">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="font-semibold text-slate-800 mt-4 mb-2">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="text-slate-700 text-sm leading-6 mb-3">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-6 mb-3 space-y-1 text-sm text-slate-700">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 mb-3 space-y-1 text-sm text-slate-700">{children}</ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-indigo-700 underline">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto border border-purple-300 rounded-xl mb-5">
      <table className="w-full text-sm text-left">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-indigo-900 text-white">{children}</thead>,
  th: ({ children }) => <th className="px-4 py-2 font-medium">{children}</th>,
  tr: ({ children }) => (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-purple-50">
      {children}
    </tr>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 text-slate-700 align-top">{children}</td>
  ),
};

export default function Interview() {
  const insightCache = useRef(new Map());

  const [interviewData, setInterviewData] = useState([]);
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getInterviews = async () => {
      const res = await api.get("/job/interview");
      setInterviewData(res.data);
    };

    getInterviews();
  }, []);

  const handleInsights = async (job) => {
    // use the saved insight if we already have it
    const cachedInsight = insightCache.current.get(job._id);

    if (cachedInsight) {
      setInsight(cachedInsight);
      return;
    }

    try {
      setLoading(true);

      const { company, role, summary } = job;
      const res = await api.post("/job/insight", { company, role, summary });

      insightCache.current.set(job._id, res.data.data);
      setInsight(res.data.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-purple-50 to-slate-300 p-4 md:p-6">
      <h1 className="text-xl font-semibold text-slate-900">Interviews</h1>
      <p className="text-slate-500 text-sm mb-5">
        Your interview rounds and AI insights for each one.
      </p>

      <div className="bg-white border border-purple-300 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-indigo-900 text-white">
              <tr>
                <th className="px-6 py-3 font-medium">Company</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">Summary</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Insights</th>
              </tr>
            </thead>

            <tbody>
              {interviewData.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                    No interviews yet.
                  </td>
                </tr>
              )}

              {interviewData.map((job) => (
                <tr
                  key={job._id}
                  className="border-b border-slate-100 last:border-0 hover:bg-purple-50"
                >
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {job.company}
                  </td>

                  <td className="px-6 py-4 text-slate-700">{job.role}</td>

                  <td className="px-6 py-4 text-slate-600">
                    <p className="line-clamp-2 max-w-xs">{job.summary}</p>
                  </td>

                  <td className="px-6 py-4">
                    <span className="bg-purple-100 text-indigo-900 text-xs px-3 py-1 rounded-full">
                      {job.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                    {new Date(job.statusDate).toISOString().split("T")[0]}
                  </td>

                  <td className="px-6 py-4">
                    <button
                      className="bg-indigo-900 text-white text-xs px-4 py-2 rounded-lg hover:bg-indigo-800 cursor-pointer whitespace-nowrap"
                      onClick={() => handleInsights(job)}
                    >
                      Get insights
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(loading || insight) && (
        <div className="bg-white border border-purple-300 rounded-2xl p-5 mt-4">
          <p className="text-xs text-slate-500 mb-3">Interview insights</p>

          {loading ? (
            <p className="text-slate-600">Loading...</p>
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownStyles}>
              {insight.replace(/【.*?】/g, "")}
            </ReactMarkdown>
          )}
        </div>
      )}
    </div>
  );
}