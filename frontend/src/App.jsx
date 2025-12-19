import { useEffect, useState } from "react";
import AdminSignIn from "./Admin/AdminSignIn.jsx";
import AdminDashboard from "./Admin/AdminDashboard.jsx";
import PublicSite from "./Pages/PublicSite.jsx";

export default function App() {
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [view, setView] = useState("public"); // "public" | "admin"

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) setAdminAuthed(true);
  }, []);

  const goAdmin = () => setView("admin");
  const goPublic = () => setView("public");

  if (view === "admin" && !adminAuthed) {
    return (
      <div>
        <div className="absolute top-4 left-4">
          <button
            onClick={goPublic}
            className="text-sm text-blue-600 underline"
          >
            Back to site
          </button>
        </div>
        <AdminSignIn onLogin={() => setAdminAuthed(true)} />
      </div>
    );
  }

  if (view === "admin" && adminAuthed) {
    return (
      <div>
        {/* The attractive "View Public Site" button (Top Right) */}
        <div className="absolute top-4 right-4 z-20"> 
          <button
            onClick={goPublic}
            className="text-sm text-white font-semibold bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded-full shadow-lg transition duration-150 flex items-center space-x-1"
          >
            👀 View Public Site
          </button>
        </div>
        <AdminDashboard onLogout={() => setAdminAuthed(false)} />
      </div>
    );
  }

  return (
    <div>
      {/* MODIFIED: The attractive "Admin" button (Top Right) */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={goAdmin}
          className="text-sm text-white font-semibold bg-green-500 hover:bg-green-700 px-3 py-1.5 rounded-full **shadow-xl** transition duration-150 flex items-center space-x-1"
        >
          🔑 Admin Login
        </button>
      </div>
      <PublicSite />
    </div>
  );
}