import { NavLink } from "react-router-dom";
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from "../Auth/AuthContext";

export default function Sidebar() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
  
  const menu = [
    { path: "/app/dashboard", label: "Dashboard" },
    { path: "/app/jobs", label: "Job List" },
    { path: "/app/reminder", label: "Reminder" },
    { path: "/app/report", label: "Weekly Report" },
    {path:"/app/addjob",label:"Add Job"},
    {path:"/app/interview",label:"Interview"}
    

  ];
    const handleLogout = async () => {
      await logout();
      toast.success('Logged out successfully')
                navigate("/login");
  
    };
  

  return (
    // <div className="w-64 bg-linear-to-br from-white via-slate-100 to-slate-300 p-2 border-r-2 pt-8">

    <div className="w-64 bg-sidebar md:p-4 border-r-2 pt-8 flex justify-between flex-col ">

      <div className="flex flex-col gap-3  md:mt-7 font-bold">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex text-white items-center gap-3 px-3 py-2 rounded-md transition
              ${isActive ? "bg-[#858de4] text-black" : "hover:bg-[#ddd9f1] hover:text-black"}`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
      <div>
             {user?.isAuthenticated ? (

          <button
            className="px-4 py-1.5 border  border-white text-white rounded-md hover:bg-gray-300 hover:cursor-pointer"
            onClick={handleLogout}
          >
            Logout
          </button>

        ) : (

          <button
            className="px-4 py-1.5 border border-white text-white rounded-md hover:bg-gray-300 hover:cursor-pointer"
            onClick={() => navigate('/login')}
          >
            Login
          </button>

        )}
      </div>

    </div>
  );
}