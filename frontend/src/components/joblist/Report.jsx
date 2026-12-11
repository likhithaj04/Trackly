import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import {
  FaBriefcase,
  FaChartPie,
  FaClock,
  FaCalendarAlt,
  FaLightbulb,
  FaRocket,
} from "react-icons/fa";
import { toast } from "react-toastify";

let reportCache = null;

const headings = [
  "Total Applications",
  "Status Breakdown",
  "Recent Activity",
  "Upcoming Interviews",
  "Insights",
  "Suggestions",
  "Motivational",
];

export default function Report() {
  const [report, setReport] = useState(reportCache);
  const [loading, setLoading] = useState(!reportCache);
  const [error,setError]=useState("")

  useEffect(() => {
    if (reportCache) return;

    api
      .get("/job/report")
      .then((res) => {
        reportCache = res.data.report;
        setReport(res.data.report);
      })
.catch((err) => {
  const message = err.response?.data?.message || "Couldn't generate the report. Try again.";

  setError(message);
  toast.error(message);
})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-full flex flex-col pt-30 items-center justify-center p-6 text-center bg-linear-to-br from-purple-100 via-purple-50 to-slate-300">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-indigo-900 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600">Generating report...</p>
      </div>
    );
  }

  return (
  <div className="h-full overflow-y-auto bg-linear-to-br from-purple-100 via-purple-50 to-slate-300 p-3 pt-16 sm:p-4 sm:pt-16 md:p-6">
    <h1 className="text-lg sm:text-xl font-semibold text-slate-900">
      Weekly career report
    </h1>
    <p className="text-slate-500 text-sm mb-4 sm:mb-5">
      Your job tracking summary for this week.
    </p>

    {report ? (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 items-start pb-4">
        {getSections(report).map(showSection)}
      </div>
    ) : (
      <div className="bg-white border border-purple-300 rounded-2xl p-6 text-slate-500">
        {error || "No report found."}
      </div>
    )}
  </div>
);
}

function getSections(text) {
  const lines = text
    .split("\n")
    .filter(
      (line) =>
        line.trim() !== "" &&
        !line.includes("===") &&
        !line.includes("---") &&
        !line.includes("Weekly Career Tracking Report")
    );

  const sections = [];
  let current = { title: "", lines: [] };

  lines.forEach((line) => {
    const isHeading = headings.some((h) => line.includes(h));

    if (isHeading) {
      if (current.title || current.lines.length > 0) {
        sections.push(current);
      }
      current = {
        title: line.replace(/\*/g, "").replace(/#/g, "").trim(),
        lines: [],
      };
    } else {
      current.lines.push(line);
    }
  });

  sections.push(current);
  return sections;
}

function showSection(section, index) {
  return (
    <div
      key={index}
      className="min-w-0 bg-white border border-purple-300 rounded-2xl p-4 sm:p-5"
    >
      {section.title && (
        <div className="flex items-center gap-2 mb-3 text-indigo-900">
          <span className="shrink-0">{getIcon(section.title)}</span>
          <h2 className="font-semibold wrap-break-word">{section.title}</h2>
        </div>
      )}

      <div className="space-y-2">{section.lines.map(showLine)}</div>
    </div>
  );
}

function showLine(line, index) {
  if (line.includes("|")) {
    const parts = line
      .split("|")
      .map((item) => item.trim())
      .filter((item) => item !== "");

    // skip the table header row
    if (parts.includes("Status")) {
      return null;
    }

    return (
      <div
        key={index}
        className="flex items-center justify-between gap-3 bg-purple-50 rounded-lg px-3 sm:px-4 py-2"
      >
        <p className="min-w-0 text-slate-700 text-sm wrap-break-word">
          {parts[0]}
        </p>
        <span className="shrink-0 bg-indigo-900 text-white text-xs px-3 py-1 rounded-full">
          {parts[1]}
        </span>
      </div>
    );
  }

  if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
    return (
      <div key={index} className="flex gap-3 items-start">
        <div className="w-1.5 h-1.5 shrink-0 rounded-full bg-indigo-900 mt-2"></div>
        <p className="min-w-0 text-slate-700 text-sm leading-6 wrap-break-word">
          {line.replace(/^\s*[-*]\s*/, "").replace(/\*/g, "")}
        </p>
      </div>
    );
  }

  return (
    <p
      key={index}
      className="text-slate-700 text-sm leading-6 wrap-break-word"
    >
      {line.replace(/\*/g, "")}
    </p>
  );
}

function getIcon(title) {
  if (title.includes("Status Breakdown")) return <FaChartPie />;
  if (title.includes("Recent Activity")) return <FaClock />;
  if (title.includes("Upcoming Interviews")) return <FaCalendarAlt />;
  if (title.includes("Insights")) return <FaLightbulb />;
  if (title.includes("Suggestions")) return <FaRocket />;
  return <FaBriefcase />;
}