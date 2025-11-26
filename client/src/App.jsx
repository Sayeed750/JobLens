import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import SuggestedJobs from "./pages/SuggestedJobs.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import ManagePosts from "./pages/ManagePosts.jsx";
import AdminPosts from "./pages/AdminPosts.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetails from "./pages/JobDetails.jsx";
import Applicants from "./pages/Applicants.jsx";
import ApplicantDetails from "./pages/ApplicantDetails.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import { MdPersonSearch } from "react-icons/md";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <span className="animate-pulse text-lg text-slate-300">Loading...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const App = () => {
  const { user, logout, token } = useAuth();
  const [inviteCount, setInviteCount] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!token || user?.role !== "user") return;
      try {
        const { fetchApplicationSummary } = await import("./services/api.js");
        const data = await fetchApplicationSummary(token);
        if (active) setInviteCount(data.invitedCount || 0);
      } catch (err) {
        // ignore errors for badge
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [token, user]);

  const navLinkClass = ({ isActive }) =>
    [
      "rounded-md px-3 py-1.5 text-sm font-medium transition",
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700",
    ].join(" ");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
          <div className="text-3xl font-bold text-slate-900 flex items-center justify-center"><MdPersonSearch /> JobLens</div>
          {user ? (
            <div className="flex items-center gap-4">
              <nav className="flex items-center gap-2">
                <NavLink to="/jobs" className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/suggested-jobs" className={navLinkClass}>
                  Suggested Jobs
                </NavLink>
                {user?.role === "user" && (
                  <NavLink to="/applications" className={navLinkClass}>
                    <span className="relative inline-flex items-center gap-2">
                      Applications
                      {inviteCount > 0 && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-2 text-[11px] font-semibold text-white">
                          {inviteCount}
                        </span>
                      )}
                    </span>
                  </NavLink>
                )}
                {user?.role === "company" && (
                  <>
                    <NavLink to="/company/posts" className={navLinkClass}>
                      Manage Posts
                    </NavLink>
                    <NavLink to="/company/applicants" className={navLinkClass}>
                      Applicants
                    </NavLink>
                  </>
                )}
                {user?.role === "admin" && (
                  <>
                    <NavLink to="/admin/users" className={navLinkClass}>
                      User Management
                    </NavLink>
                    <NavLink to="/admin/posts" className={navLinkClass}>
                      Post Management
                    </NavLink>
                  </>
                )}
              </nav>
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-700">
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-md bg-slate-200 px-3 py-1.5 text-sm font-medium text-slate-800 transition hover:bg-slate-300"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <nav className="flex items-center gap-3 text-sm text-slate-600">
              <Link to="/login" className="transition hover:text-slate-900">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-indigo-600 px-3 py-1.5 font-medium text-white transition hover:bg-indigo-500"
              >
                Register
              </Link>
            </nav>
          )}
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/dashboard" replace /> : <Login />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/dashboard" replace /> : <Register />}
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/suggested-jobs"
            element={
              <ProtectedRoute>
                <SuggestedJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <MyApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/posts"
            element={
              <ProtectedRoute>
                <AdminPosts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/posts"
            element={
              <ProtectedRoute>
                <ManagePosts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/applicants"
            element={
              <ProtectedRoute>
                <Applicants />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/applicants/:id"
            element={
              <ProtectedRoute>
                <ApplicantDetails />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white/90 py-4">
        <p className="text-center text-xs text-slate-500">
          {"Copyright " +
            new Date().getFullYear() +
            " PDFAnalyzer. All rights reserved."}
        </p>
      </footer>
    </div>
  );
};

export default App;
