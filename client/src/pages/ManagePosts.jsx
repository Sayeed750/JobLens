import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { createJob, deleteJob, fetchMyJobs, updateJob } from '../services/api.js';

const statusColors = {
  approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  rejected: 'bg-rose-100 text-rose-700 border-rose-200'
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${
      statusColors[status] || 'bg-slate-100 text-slate-600 border-slate-200'
    }`}
  >
    {status || 'pending'}
  </span>
);

const emptyForm = {
  title: '',
  company: '',
  location: '',
  description: '',
  skills: '',
  url: ''
};

const ManagePosts = () => {
  const { token, user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [savingId, setSavingId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const skillsArray = useMemo(
    () =>
      form.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [form.skills]
  );

  const loadJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyJobs(token);
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === 'company') {
      loadJobs();
    }
  }, [token, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavingId('new');
    setError(null);
    try {
      await createJob(
        {
          ...form,
          skills: skillsArray
        },
        token
      );
      setForm(emptyForm);
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const startEdit = (job) => {
    setEditingId(job._id);
    setForm({
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      skills: job.skills?.join(', ') || '',
      url: job.url || ''
    });
  };

  const handleUpdate = async (id) => {
    setSavingId(id);
    setError(null);
    try {
      await updateJob(
        id,
        {
          ...form,
          skills: skillsArray
        },
        token
      );
      setEditingId(null);
      setForm(emptyForm);
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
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

  if (user?.role !== 'company') {
    return (
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h1 className="text-xl font-semibold text-slate-900">Manage Posts</h1>
        <p className="text-sm text-slate-600 mt-2">Only company accounts can manage job posts.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h1 className="text-xl font-semibold text-slate-900">Create Job Post</h1>
        <p className="text-sm text-slate-600 mb-4">
          New posts require admin approval before going live.
        </p>
        {error && <p className="mb-3 text-sm text-rose-600">Error: {error}</p>}
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm text-slate-700">
            Title
            <input
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-700">
            Company
            <input
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              required
              value={form.company}
              onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-700">
            Location
            <input
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              required
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-700 md:col-span-2">
            Description
            <textarea
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              required
              rows="3"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-700 md:col-span-2">
            Skills (comma separated)
            <input
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              required
              value={form.skills}
              onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-700 md:col-span-2">
            Optional Link
            <input
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            />
          </label>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={savingId === 'new'}
              className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {savingId === 'new' ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900">My Posts</h2>
          {loading && <span className="text-sm text-slate-600">Loading...</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-900">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Title</th>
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
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      type="button"
                      className="rounded border border-slate-300 px-3 py-1 text-sm text-slate-800 transition hover:bg-slate-100"
                      onClick={() => startEdit(job)}
                      disabled={savingId === job._id}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="rounded border border-rose-300 px-3 py-1 text-sm text-rose-700 transition hover:bg-rose-50"
                      onClick={() => handleDelete(job._id)}
                      disabled={savingId === job._id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan="3" className="px-4 py-6 text-center text-slate-500">
                    No posts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingId && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">Edit Post</h2>
            <button
              type="button"
              className="text-sm text-slate-600 hover:text-slate-800"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          </div>
          <form className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-slate-700">
              Title
              <input
                className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-700">
              Company
              <input
                className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                value={form.company}
                onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-700">
              Location
              <input
                className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-700 md:col-span-2">
              Description
              <textarea
                className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                rows="3"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-700 md:col-span-2">
              Skills (comma separated)
              <input
                className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                value={form.skills}
                onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-700 md:col-span-2">
              Optional Link
              <input
                className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              />
            </label>
            <div className="md:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingId === editingId}
                onClick={() => handleUpdate(editingId)}
                className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
              >
                {savingId === editingId ? 'Saving...' : 'Save & Resubmit'}
              </button>
            </div>
          </form>
          <p className="mt-3 text-xs text-slate-500">
            Note: Edited posts are resubmitted for admin approval.
          </p>
        </div>
      )}
    </div>
  );
};

export default ManagePosts;
