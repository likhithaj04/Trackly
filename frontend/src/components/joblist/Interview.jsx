import React, { useEffect, useRef, useState } from "react";
import api from "../../utils/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const markdownStyles = {
  h1: ({ children }) => (
    <h1 className="text-xl sm:text-2xl font-bold text-indigo-900 mt-6 mb-3">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-lg sm:text-xl font-semibold text-indigo-900 mt-6 mb-3 pb-2 border-b border-purple-200">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base sm:text-lg font-semibold text-slate-800 mt-5 mb-2">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="font-semibold text-slate-800 mt-4 mb-2">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="text-slate-700 text-sm leading-6 mb-3 wrap-break-word">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-5 sm:pl-6 mb-3 space-y-1 text-sm text-slate-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 sm:pl-6 mb-3 space-y-1 text-sm text-slate-700">
      {children}
    </ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-indigo-700 underline wrap-break-word"
    >
      {children}
    </a>
  ),

  table: ({ children }) => (
    <div className="overflow-x-auto border border-purple-300 rounded-xl mb-5">
      <table className="w-full text-sm text-left">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-indigo-900 text-white">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="px-3 sm:px-4 py-2 font-medium whitespace-nowrap">
      {children}
    </th>
  ),
  tr: ({ children }) => (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-purple-50">
      {children}
    </tr>
  ),
  td: ({ children }) => (
    <td className="px-3 sm:px-4 py-3 text-slate-700 align-top min-w-32">
      {children}
    </td>
  ),
};

const formatDate = (d) =>
  d ? new Date(d).toISOString().split("T")[0] : "—";

export default function Interview() {
  const insightCache = useRef(new Map());
  const insightRef = useRef(null);

  const [interviewData, setInterviewData] = useState([]);
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);
  const[error,setError]=useState("")

  useEffect(() => {
    const getInterviews = async () => {
      try {
        const res = await api.get("/job/interview");
        setInterviewData(res.data);
      } catch (err) {
  console.log(err);
  setError(
    err.response?.data?.message ||
    (err.code === "ECONNABORTED" ? "This is taking too long. Please try again later" : "Couldn't load insights. Try again later.")
  );
  toast.error(error)
} finally {
  setLoading(false);
}
    };

    getInterviews();
  }, []);

  // on small screens the insights panel sits below the list, so bring it into view
  const scrollToInsights = () => {
    requestAnimationFrame(() =>
      insightRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  const handleInsights = async (job) => {
    // use the saved insight if we already have it
    const cachedInsight = insightCache.current.get(job._id);

    if (cachedInsight) {
      setInsight(cachedInsight);
      scrollToInsights();
      return;
    }

    try {
      setLoading(true);
      scrollToInsights();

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

  const InsightButton = ({ job, className = "" }) => (
  <button
    disabled={loading}
    className={`bg-indigo-900 text-white text-xs px-4 py-2 rounded-lg hover:bg-indigo-800 cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-indigo-900 ${className}`}
    onClick={() => handleInsights(job)}
  >
    {loading ? "Loading..." : "Get insights"}
  </button>
);

  const StatusBadge = ({ status }) => (
    <span className="inline-block bg-purple-100 text-indigo-900 text-xs px-3 py-1 rounded-full">
      {status}
    </span>
  );

  return (
    <div className="min-h-full bg-linear-to-br from-purple-100 via-purple-50 to-slate-300 p-3 sm:p-4 md:p-6">
      <h1 className="text-lg sm:text-xl font-semibold text-slate-900">
        Interviews
      </h1>
      <p className="text-slate-500 text-sm mb-4 sm:mb-5">
        Your interview rounds and AI insights for each one.
      </p>

      <div className="bg-white border border-purple-300 rounded-2xl overflow-hidden">
        {/* ===== Mobile / small tablet: cards (hidden from lg up) ===== */}
        <ul className="lg:hidden divide-y divide-slate-100">
          {interviewData.length === 0 && (
            <li className="px-4 py-8 text-center text-slate-500 text-sm">
              No interviews yet.
            </li>
          )}

          {interviewData.map((job) => (
            <li key={job._id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">
                    {job.company}
                  </p>
                  <p className="text-sm text-slate-700 truncate">{job.role}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>

              {job.summary && (
                <p className="text-sm text-slate-600 line-clamp-3 wrap-break-word">
                  {job.summary}
                </p>
              )}

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {formatDate(job.statusDate)}
                </span>
                <InsightButton job={job} />
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-indigo-900 text-white">
              <tr>
                <th className="px-4 xl:px-6 py-3 font-medium">Company</th>
                <th className="px-4 xl:px-6 py-3 font-medium">Role</th>
                <th className="px-4 xl:px-6 py-3 font-medium">Summary</th>
                <th className="px-4 xl:px-6 py-3 font-medium">Status</th>
                <th className="px-4 xl:px-6 py-3 font-medium">Date</th>
                <th className="px-4 xl:px-6 py-3 font-medium">Insights</th>
              </tr>
            </thead>

            <tbody>
              {interviewData.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-8 text-center text-slate-500"
                  >
                    No interviews yet.
                  </td>
                </tr>
              )}

              {interviewData.map((job) => (
                <tr
                  key={job._id}
                  className="border-b border-slate-100 last:border-0 hover:bg-purple-50"
                >
                  <td className="px-4 xl:px-6 py-4 font-medium text-slate-900">
                    {job.company}
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-slate-700">
                    {job.role}
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-slate-600">
                    <p className="line-clamp-2 max-w-xs wrap-break-word">
                      {job.summary}
                    </p>
                  </td>
                  <td className="px-4 xl:px-6 py-4">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-slate-600 whitespace-nowrap">
                    {formatDate(job.statusDate)}
                  </td>
                  <td className="px-4 xl:px-6 py-4">
                    <InsightButton job={job} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(loading || insight) && (
        <div
          ref={insightRef}
          className="bg-white border border-purple-300 rounded-2xl p-4 sm:p-5 mt-4 scroll-mt-4"
        >
          <p className="text-xs text-slate-500 mb-3">Interview insights</p>

          {loading ? (
            <p className="text-slate-600">Loading...</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownStyles}
            >
              {insight.replace(/【.*?】/g, "")}
            </ReactMarkdown>
          )}
        </div>
      )}
    </div>
  );
}