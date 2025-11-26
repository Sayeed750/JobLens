import { useEffect, useState } from 'react';
import { approveJob, deleteJob, fetchPendingJobs, rejectJob } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const StatusBadge = () => (
  <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
    Pending
  </span>
);

const AdminPosts = () => {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPendingJobs(token);
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === 'admin') {
      loadJobs();
    }
  }, [token, user]);

  const handleApprove = async (id) => {
    setSavingId(id);
    setError(null);
    try {
      await approveJob(id, token);
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleReject = async (id) => {
    setSavingId(id);
    setError(null);
    try {
      await rejectJob(id, rejectReason, token);
      setRejectReason('');
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    setSavingId(id);
    setError(null);
    try {
      await deleteJob(id, token);
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h1 className="text-xl font-semibold text-slate-900">Post Management</h1>
        <p className="text-sm text-slate-600 mt-2">Admin access required.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Post Management</h1>
            <p className="text-sm text-slate-600">Review, approve, reject, or delete job posts.</p>
          </div>
          {loading && <span className="text-sm text-slate-600">Loading...</span>}
        </div>

        {error && <p className="text-sm text-rose-600 mb-3">Error: {error}</p>}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-900">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Job</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{job.title}</div>
                    <div className="text-xs text-slate-600">
                      {job.company} · {job.location}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 line-clamp-2">{job.description}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge />
                  </td>
                  <td className="px-4 py-3 space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded bg-emerald-600 px-3 py-1 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                        disabled={savingId === job._id}
                        onClick={() => handleApprove(job._id)}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="rounded border border-rose-300 px-3 py-1 text-sm text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                        disabled={savingId === job._id}
                        onClick={() => handleDelete(job._id)}
                      >
                        Delete
                      </button>
                    </div>
                    <div className="flex flex-col gap-2">
                      <textarea
                        className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        rows="2"
                        placeholder="Optional rejection reason"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                      />
                      <button
                        type="button"
                        className="rounded border border-amber-300 px-3 py-1 text-sm text-amber-700 transition hover:bg-amber-50 disabled:opacity-60 self-start"
                        disabled={savingId === job._id}
                        onClick={() => handleReject(job._id)}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan="3" className="px-4 py-6 text-center text-slate-500">
                    No pending posts.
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

export default AdminPosts;
