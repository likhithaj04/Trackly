import Navbar from '../Nav/Navbar';
import { Outlet } from "react-router-dom";
import Sidebar from '../Layout/Sidebar';
import Landing from './Landing';

function Welcome() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 ">
        <Sidebar />
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden rounded-tr-4xl rounded-br-4xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default Welcome;