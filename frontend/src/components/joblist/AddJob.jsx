import { useRef, useState } from "react";
import api from "../../utils/api";
import { toast } from "react-toastify";
import { useJobs } from "../Auth/JobContext";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 " +
  "placeholder:text-gray-400 transition " +
  "focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/15";

function AddJob() {
  const textareaRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
const {dispatch}=useJobs()

  const handleInput = () => {
    const el = textareaRef.current;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  };


async function handleSubmit(e) {
  e.preventDefault();

  const form = e.currentTarget;
  setLoading(true);

  try {
    const formData = new FormData(form);

    const res = await api.post("/job/jobdata", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    dispatch({
      type: "ADD_JOB",
      payload: res.data.data
    });

    toast.success("Job added");

    form.reset();
    setFileName("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

  } catch (err) {
    console.error(err);
    toast.error("Unable to add job");
  } finally {
    setLoading(false);
  }
}

  return (
    <div className="flex h-screen overflow-y-auto bg-slate-300  [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <div className="m-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-rose2 p-6 shadow-lg sm:p-8">
        <h2 className="mb-1 text-center text-2xl font-semibold text-gray-900">
          Add job details
        </h2>
        <p className="mb-8 text-center text-sm text-gray-600">
          Save a job and attach the resume you want to use for it.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="company" className="text-sm font-medium text-gray-800">
              Company name
            </label>
            <input
              id="company"
              name="company"
              type="text"
              required
              placeholder="e.g. Acme Corp"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="role" className="text-sm font-medium text-gray-800">
              Role
            </label>
            <input
              id="role"
              name="role"
              type="text"
              required
              placeholder="e.g. Frontend Developer"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="summary" className="text-sm font-medium text-gray-800">
              Description
            </label>
            <textarea
              id="summary"
              name="summary"
              ref={textareaRef}
              onInput={handleInput}
              rows={3}
              placeholder="Paste the job description..."
              className={`${inputClass} min-h-22 resize-none overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="resume" className="text-sm font-medium text-gray-800">
              Resume
            </label>
            <label
              htmlFor="resume"
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-gray-400 bg-white px-3.5 py-3 text-sm transition hover:border-gray-900 focus-within:ring-2 focus-within:ring-gray-900/15"
            >
              <span className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white">
                Choose file
              </span>
              <span className="truncate text-gray-600">
                {fileName || "No file selected"}
              </span>
              <input
                id="resume"
                name="resume"
                type="file"
                accept=".pdf,.doc,.docx"
                className="sr-only"
                onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-lg bg-gray-900 py-2.5 text-sm font-medium text-white transition hover:bg-black focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Adding job..." : "Add job"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddJob;