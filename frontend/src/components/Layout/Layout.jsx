import { useState } from "react";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="flex h-dvh w-full overflow-hidden">
      {/* Fixed sidebar */}
      <aside className="w-52 shrink-0 h-full overflow-y-auto">
        <Sidebar />
      </aside>

      {/* Content area */}
      <main className="flex-1 min-w-0 h-full overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
  