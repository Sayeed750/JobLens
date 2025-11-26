import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { acceptInterviewInvite, fetchMyApplications } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const StatusBadge = ({ status }) => {
  const colors = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    invited: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    accepted: 'bg-blue-100 text-blue-700 border-blue-200',
    rejected: 'bg-rose-100 text-rose-700 border-rose-200'
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${
        colors[status] || colors.pending
      }`}
    >
      {status || 'pending'}
    </span>
  );
};

const MyApplications = () => {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [acceptingId, setAcceptingId] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMyApplications(token);
        if (active) setApplications(data.applications || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (token && user?.role === 'user') {
      load();
    }
    return () => {
      active = false;
    };
  }, [token, user]);

  const acceptInvite = async (id) => {
    setAcceptingId(id);
    setError(null);
    setSuccess('');
    try {
      const data = await acceptInterviewInvite(id, token);
      setApplications((prev) =>
        prev.map((app) => (app._id === id ? { ...app, ...data.application } : app))
      );
      setSuccess('Interview invite accepted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setAcceptingId(null);
    }
  };

  if (user?.role !== 'user') {
    return (
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h1 className="text-xl font-semibold text-slate-900">Applications</h1>
        <p className="mt-2 text-sm text-slate-600">Only regular users can view applications.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl space-y-4">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">My Applications</h1>
            <p className="text-sm text-slate-600">Track status and interview invites.</p>
          </div>
          {loading && <span className="text-sm text-slate-600">Loading...</span>}
        </div>

        {error && <p className="mt-2 text-sm text-rose-600">Error: {error}</p>}
        {success && <p className="mt-2 text-sm text-emerald-600">{success}</p>}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-900">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Job</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Decision</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Action</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      to={`/jobs/${app.job?._id || ''}`}
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      {app.job?.title || 'Job removed'}
                    </Link>
                    <div className="text-xs text-slate-600">{app.job?.company}</div>
                    <div className="text-xs text-slate-500">{app.note || 'No note'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {app.status === 'invited'
                      ? app.decisionNote || 'You have been invited. Please respond.'
                      : app.status === 'accepted'
                        ? app.decisionNote || 'You accepted the interview invite.'
                      : app.decisionNote || '—'}
                  </td>
                  <td className="px-4 py-3">
                    {app.status === 'invited' ? (
                      <button
                        type="button"
                        onClick={() => acceptInvite(app._id)}
                        disabled={acceptingId === app._id}
                        className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                      >
                        {acceptingId === app._id ? 'Accepting...' : 'Accept Invite'}
                      </button>
                    ) : app.status === 'accepted' ? (
                      <span className="text-xs font-semibold text-emerald-600">Accepted</span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {new Date(app.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {applications.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-slate-500">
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

export default MyApplications;
