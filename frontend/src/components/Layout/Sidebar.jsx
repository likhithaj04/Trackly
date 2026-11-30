import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const menu = [
    { path: "/app/dashboard", label: "Dashboard" },
    { path: "/app/jobs", label: "Job List" },
    { path: "/app/reminder", label: "Reminder" },
    { path: "/app/report", label: "Weekly Report" },
    {path:"/app/addjob",label:"Add Job"},
    {path:"/app/interview",label:"Interview"}
    

  ];

  return (
    <div className="w-64 bg-linear-to-br from-white via-slate-100 to-slate-300 p-2 border-r-2 pt-8">


      <div className="flex flex-col gap-2">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md transition
              ${isActive ? "bg-[#bdc1ec]" : "hover:bg-[#a09ac5]"}`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

    </div>
  );
}