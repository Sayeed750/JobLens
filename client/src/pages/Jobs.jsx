import { useEffect, useState } from 'react';
import { deleteJob, fetchAllJobs } from '../services/api.js';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Jobs = () => {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAllJobs();
        if (!isMounted) return;
        setJobs(data.jobs || []);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleDelete = async (event, jobId) => {
    event.preventDefault();
    event.stopPropagation();
    if (!token || user?.role !== 'admin') {
      setError('Admin access required to delete posts.');
      return;
    }
    if (!window.confirm('Delete this post?')) return;

    setSavingId(jobId);
    setError(null);
    try {
      await deleteJob(jobId, token);
      setJobs((prev) => prev.filter((job) => job._id !== jobId));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Open Positions</h1>
            <p className="text-sm text-slate-600">
              Browse all approved job postings. You can view details or apply (login required).
            </p>
          </div>
          {!user && (
            <Link
              to="/login"
              className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Login to apply
            </Link>
          )}
        </div>

        {loading && <p className="mt-4 text-sm text-slate-600">Loading jobs...</p>}
        {error && <p className="mt-4 text-sm text-rose-600">Error: {error}</p>}

        {!loading && !error && (
          <div className="mt-6 grid gap-4">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="text-lg font-semibold text-indigo-700 hover:text-indigo-800"
                      >
                        {job.title}
                      </Link>
                      <span className="text-sm text-slate-500">|</span>
                      <span className="text-sm text-slate-700">{job.company}</span>
                    </div>
                    <p className="text-sm text-slate-600">{job.location}</p>
                    <p className="text-sm text-slate-700 line-clamp-3">{job.description}</p>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {job.skills?.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wide text-slate-500">
                      <span>Posted: {new Date(job.createdAt).toLocaleDateString()}</span>
                      <Link
                        to={`/jobs/${job._id}`}
                        className="font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      className="rounded border border-rose-300 px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                      disabled={savingId === job._id}
                      onClick={(event) => handleDelete(event, job._id)}
                    >
                      {savingId === job._id ? 'Deleting...' : 'Delete'}
                    </button>
                  )}
                </div>
              </article>
            ))}
            {jobs.length === 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-slate-600">
                No approved jobs yet. Check back soon.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
