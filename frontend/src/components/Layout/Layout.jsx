import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      {/* "=" button, mobile only */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="fixed left-3 top-3 z-40 rounded-md bg-sidebar p-2 text-white shadow-md md:hidden"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" d="M5 9h14M5 15h14" />
          </svg>
        </button>
      )}

      {/* Backdrop, mobile only */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar: hidden on mobile unless open, always shown on md+ */}
      <aside
        className={`${
          open ? "fixed inset-y-0 left-0 z-50 block" : "hidden"
        } h-full shrink-0 overflow-y-auto md:static md:z-auto md:block`}
      >
        <Sidebar onNavigate={() => setOpen(false)} />
      </aside>

      <main className="h-full min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}