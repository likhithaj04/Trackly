import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../Auth/AuthContext";

export default function Sidebar({ onNavigate }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menu = [
    { path: "/app/dashboard", label: "Dashboard" },
    { path: "/app/jobs", label: "Job List" },
    { path: "/app/reminder", label: "Reminder" },
    { path: "/app/report", label: "Weekly Report" },
    { path: "/app/addjob", label: "Add Job" },
    { path: "/app/interview", label: "Interview" },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    onNavigate?.();
    navigate("/login");
  };

  const handleLogin = () => {
    onNavigate?.();
    navigate("/login");
  };

  return (
    <div className="w-40 md:w-64 min-h-full bg-sidebar p-2 md:p-4 border-r-2 pt-4 md:pt-8 flex justify-between flex-col">
      <div className="flex flex-col gap-2 md:gap-3 md:mt-7 font-bold">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex text-white items-center gap-2 md:gap-3 px-2 md:px-3 py-2 rounded-md transition text-sm md:text-base
              ${isActive ? "bg-[#858de4] text-black" : "hover:bg-[#ddd9f1] hover:text-black"}`
            }
          >
            {item.icon && <span>{item.icon}</span>}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="pt-4">
        {user?.isAuthenticated ? (
          <button
            className="px-3 md:px-4 py-1.5 text-sm md:text-base border border-white text-white rounded-md hover:bg-gray-300 hover:cursor-pointer"
            onClick={handleLogout}
          >
            Logout
          </button>
        ) : (
          <button
            className="px-3 md:px-4 py-1.5 text-sm md:text-base border border-white text-white rounded-md hover:bg-gray-300 hover:cursor-pointer"
            onClick={handleLogin}
          >
            Login
          </button>
        )}
      </div>
    </div>
  );
}