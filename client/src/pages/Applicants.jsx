import { useEffect, useState } from 'react';
import { fetchCompanyApplicants } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

const Applicants = () => {
  const { token, user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchCompanyApplicants(token);
        if (active) {
          setApplications(data.applications || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (token && user?.role === 'company') {
      load();
    }
    return () => {
      active = false;
    };
  }, [token, user]);

  if (user?.role !== 'company') {
    return (
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h1 className="text-xl font-semibold text-slate-900">Applicants</h1>
        <p className="mt-2 text-sm text-slate-600">Only company accounts can view applicants.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl space-y-4">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Applicants</h1>
            <p className="text-sm text-slate-600">
              Applications submitted to your job posts.
            </p>
          </div>
          {loading && <span className="text-sm text-slate-600">Loading...</span>}
        </div>

        {error && <p className="mt-2 text-sm text-rose-600">Error: {error}</p>}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-900">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Applicant</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Job</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Note</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Date</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      to={`/company/applicants/${app._id}`}
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      {app.applicant?.name || '—'}
                    </Link>
                    <div className="text-xs text-slate-600">{app.applicant?.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{app.job?.title}</div>
                    <div className="text-xs text-slate-600">{app.job?.company}</div>
                    {app.job?._id && (
                      <Link
                        to={`/jobs/${app.job._id}`}
                        className="text-xs text-indigo-600 hover:text-indigo-700"
                      >
                        View job
                      </Link>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {app.note ? app.note : <span className="text-slate-400">No note</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {new Date(app.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/company/applicants/${app._id}`}
                      className="rounded border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      View details
                    </Link>
                  </td>
                </tr>
              ))}
              {applications.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-slate-500">
                    No applications yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Applicants;
