import { useState } from "react";
import api from "../../utils/api";
import { FaFileAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { useJobs } from "../Auth/JobContext";
import { useAuth } from "../Auth/AuthContext";

const STATUS_OPTIONS = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "interviewd", label: "Interviewed" },
  { value: "assessment", label: "Assessment" },
  { value: "joboffer", label: "Job offer" },
  { value: "rejected", label: "Rejected" },
];

const statusStyles = {
  applied: "bg-blue-100 text-blue-700",
  interview: "bg-yellow-100 text-yellow-700",
  interviewd: "bg-blue-300 text-black", // matches the option value above
  interviewed: "bg-blue-300 text-black",
  assessment: "bg-indigo-100 text-yellow-700",
  joboffer: "bg-green-100 text-green-700",
  selected: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const WORD_LIMIT = 20;


function Summary({ job, expanded, onToggle }) {
  if (!job.summary) return <span className="text-gray-400">—</span>;

  const words = job.summary.split(/\s+/);
  const isLong = words.length > WORD_LIMIT;

  return (
    <>
      {expanded || !isLong
        ? job.summary
        : words.slice(0, WORD_LIMIT).join(" ") + "..."}
      {isLong && (
        <button
          onClick={onToggle}
          className="text-indigo-600 font-semibold ml-1 hover:underline"
        >
          {expanded ? "Less" : "More"}
        </button>
      )}
    </>
  );
}

function StatusSelect({ job, onChange }) {
  const style =
    statusStyles[job.status?.toLowerCase()] || "bg-gray-100 text-gray-700";
  return (
    <select
      value={job.status}
      onChange={(e) => onChange({ status: e.target.value })}
      className={`px-3 py-2 text-xs font-medium rounded-full outline-none cursor-pointer max-w-full ${style}`}
    >
      {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function StatusDate({ job, onChange }) {
  return (
    <input
      type="date"
      value={
        job.statusDate
          ? new Date(job.statusDate).toISOString().split("T")[0]
          : ""
      }
      onChange={(e) => onChange({ statusDate: e.target.value })}
      className="border rounded-lg px-2 py-1 text-sm max-w-full"
    />
  );
}

function ResumeButton({ onOpen }) {
  return (
    <button
      onClick={onOpen}
      className="text-indigo-600 hover:text-indigo-800 p-1"
      aria-label="View resume"
    >
      <FaFileAlt size={18} />
    </button>
  );
}

function DeleteButton({ onDelete }) {
  return (
    <button
      onClick={onDelete}
      className="text-red-600 hover:text-red-800 cursor-pointer p-1"
    >
      Delete
    </button>
  );
}

const appliedDate = (job) =>
  job.appliedAt ? new Date(job.appliedAt).toLocaleDateString() : "—";

/* ------------------------------------------------------------------ */

export default function Joblist() {
  const { user } = useAuth();
  const [selectedResume, setSelectedResume] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const { jobs, dispatch } = useJobs();

  const updateStatus = async (jobId, updatedFields) => {
    try {
      await api.patch(`job/jobstatus/${jobId}`, updatedFields);
      dispatch({
        type: "UPDATE_JOB",
        payload: { id: jobId, fields: updatedFields },
      });
    } catch (err) {
      console.log(err);
      toast.error("Failed to update, try again later");
    }
  };

  const handleDelete = async (jobId) => {
    try {
      await api.post(`job/deleteJobs/${jobId}`);
      dispatch({ type: "DELETE_JOB", payload: jobId });
      toast.success("Job deleted successfully");
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete, try again later");
    }
  };

  const openResume = (job) => {
    if (!job.resumeUrl) {
      toast.error("Resume not found");
      return;
    }
    setSelectedResume(
      `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
        job.resumeUrl
      )}`
    );
  };

  const toggleRow = (id) =>
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    // pb-* keeps the last row clear of the bottom edge / mobile browser bars.
    // min-h-full lets the page grow with its content instead of clipping it.
<div className="h-full overflow-y-auto p-3 pt-15 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:p-6 sm:pt-15 sm:pb-10">
        <div className="max-w-9xl mx-auto bg-white shadow-xl rounded-2xl border border-black overflow-hidden">
        <div className="bg-linear-to-r from-purple-400 via-blue-300 to-blue-950 p-4 sm:p-5">
          <h1 className="text-xl sm:text-2xl font-semibold text-black">
            All Jobs
          </h1>
        </div>

        {/* Mobile / tablet: card list */}
        <ul className="lg:hidden divide-y">
          {jobs.length === 0 && (
            <li className="p-6 text-center text-gray-500 text-sm">
              No jobs yet.
            </li>
          )}

          {jobs.map((job) => (
            <li key={job._id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {job.company}
                  </p>
                  <p className="text-sm text-gray-700 truncate">{job.role}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Applied {appliedDate(job)}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <ResumeButton onOpen={() => openResume(job)} />
                  <DeleteButton onDelete={() => handleDelete(job._id)} />
                </div>
              </div>

              <p className="text-sm text-gray-600 wrap-break-word">
                <Summary
                  job={job}
                  expanded={expandedRows[job._id]}
                  onToggle={() => toggleRow(job._id)}
                />
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <StatusSelect
                  job={job}
                  onChange={(fields) => updateStatus(job._id, fields)}
                />
                <StatusDate
                  job={job}
                  onChange={(fields) => updateStatus(job._id, fields)}
                />
              </div>
            </li>
          ))}
        </ul>

        {/* Desktop: table (scrolls sideways inside the card if it gets tight) */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="px-4 xl:px-6 py-3">Company</th>
                <th className="px-4 xl:px-6 py-3">Role</th>
                <th className="px-4 xl:px-6 py-3">Summary</th>
                <th className="px-4 xl:px-6 py-3">Applied At</th>
                <th className="px-4 xl:px-6 py-3">Status</th>
                <th className="px-4 xl:px-6 py-3">Status Date</th>
                <th className="px-4 xl:px-6 py-3">Resume</th>
                <th className="px-4 xl:px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job._id}
                  className="border-b hover:bg-gray-50 transition duration-200"
                >
                  <td className="px-4 xl:px-6 py-4 font-medium text-gray-900">
                    {job.company}
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-gray-700">
                    {job.role}
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-gray-600 max-w-xs xl:max-w-md wrap-break-word">
                    <Summary
                      job={job}
                      expanded={expandedRows[job._id]}
                      onToggle={() => toggleRow(job._id)}
                    />
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-gray-500 whitespace-nowrap">
                    {appliedDate(job)}
                  </td>
                  <td className="px-4 xl:px-6 py-4">
                    <StatusSelect
                      job={job}
                      onChange={(fields) => updateStatus(job._id, fields)}
                    />
                  </td>
                  <td className="px-4 xl:px-6 py-4">
                    <StatusDate
                      job={job}
                      onChange={(fields) => updateStatus(job._id, fields)}
                    />
                  </td>
                  <td className="px-4 xl:px-6 py-4">
                    <ResumeButton onOpen={() => openResume(job)} />
                  </td>
                  <td className="px-4 xl:px-6 py-4">
                    <DeleteButton onDelete={() => handleDelete(job._id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedResume(null)}
          />

          <div className="relative bg-white w-full max-w-4xl h-[90dvh] rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50 shrink-0">
              <span className="text-sm text-gray-600 font-medium">
                Resume Preview
              </span>
              <button
                onClick={() => setSelectedResume(null)}
                className="text-gray-500 hover:text-black text-xl leading-none p-1"
                aria-label="Close preview"
              >
                ✖
              </button>
            </div>

            <iframe
              src={selectedResume}
              className="flex-1 min-h-0 w-full"
              title="Resume PDF"
            />
          </div>
        </div>
      )}
    </div>
  );
}