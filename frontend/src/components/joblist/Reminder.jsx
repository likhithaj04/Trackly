import { useEffect, useState } from "react";
import api from "../../utils/api";

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export default function Reminder() {
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      const res = await api.get("job/alljob");
      const jobs = res.data.data;

      // Compare by calendar day so events happening later today still show up
      const today = startOfDay(new Date());
      const limit = new Date(today);
      limit.setDate(today.getDate() + 5);

      const upcoming = jobs
        .filter((job) => {
          if (!job.statusDate) return false;
          const eventDate = startOfDay(job.statusDate);
          return (
            eventDate >= today &&
            eventDate <= limit &&
            ["interview", "assessment"].includes(job.status)
          );
        })
        .sort((a, b) => new Date(a.statusDate) - new Date(b.statusDate));

      setReminders(upcoming);
    } catch (err) {
      console.log(err);
    }
  };

  const getDaysLeft = (date) =>
    Math.round((startOfDay(date) - startOfDay(new Date())) / 86400000);

  return (
    <div className="p-3 sm:p-4 md:p-6 pt-10">
      <div className="rounded-xl bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6">
        <h1 className="mb-4 text-xl font-bold text-gray-800 sm:mb-6 sm:text-2xl">
          Upcoming Reminders
        </h1>

        {reminders.length === 0 ? (
          <p className="text-gray-500">No upcoming events</p>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {reminders.map((job) => {
              const daysLeft = getDaysLeft(job.statusDate);

              return (
                <div
                  key={job._id}
                  className="flex flex-col gap-3 rounded-xl border p-4 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold sm:text-lg">
                      {job.company}
                    </h2>
                    <p className="truncate text-gray-600">{job.role}</p>
                    <p className="mt-1 text-sm capitalize text-indigo-600">
                      {job.status}
                    </p>
                  </div>

                  {/* Stacks under the info on mobile, right-aligned beside it on sm+ */}
                  <div className="flex items-center justify-between border-t pt-3 sm:block sm:shrink-0 sm:border-t-0 sm:pt-0 sm:text-right">
                    <p className="font-medium">
                      {new Date(job.statusDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-red-500">
                      {daysLeft === 0 ? "Today" : `${daysLeft} day(s) left`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}