import { useRef, useState } from "react";
import api from "../../utils/api";
import { toast } from "react-toastify";
import { useJobs } from "../Auth/JobContext";
import bgImage from "../../assets/overlay.jpg"; // <-- change to your actual file name/path

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 " +
  "placeholder:text-gray-400 transition " +
  "focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/15";

function AddJob() {
  const textareaRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const { dispatch } = useJobs();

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
        payload: res.data.data,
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
    <div className="relative h-full w-full overflow-hidden bg-pink-100 p-3 sm:p-4 flex">
      {/* Background image layer */}
      <img
        src={bgImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover opacity-20"
      />

      {/* Form card sits above the image */}
      <div className="relative z-10 m-auto w-full max-w-lg max-h-full overflow-y-auto rounded-2xl border border-gray-200 bg-mauve-600 p-5 shadow-lg sm:p-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <h2 className="mb-1 text-center text-2xl font-semibold text-gray-900">
          Add job details
        </h2>
        <p className="mb-6 text-center text-sm text-white sm:mb-8">
          Save a job and attach the resume you want to use for it.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5 text-white">
            <label htmlFor="company" className="text-sm font-medium text-white">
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
            <label htmlFor="role" className="text-sm font-medium text-white">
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
            <label htmlFor="summary" className="text-sm font-medium text-white">
              Description
            </label>
            <textarea
              id="summary"
              name="summary"
              ref={textareaRef}
              onInput={handleInput}
              rows={3}
              placeholder="Add job decription..."
              className={`${inputClass} min-h-22 resize-none overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="resume" className="text-sm font-medium text-white">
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