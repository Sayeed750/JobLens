import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { applyToJob, fetchJobById } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchJobById(id);
        if (!isMounted) return;
        setJob(data.job);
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
  }, [id]);

  const handleApply = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    setApplying(true);
    setError(null);
    setSuccess('');
    try {
      await applyToJob(id, note, token);
      setSuccess('Application submitted!');
      setNote('');
    } catch (err) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="w-full max-w-4xl space-y-4">
      <Link to="/jobs" className="text-sm text-indigo-600 hover:text-indigo-700">
        ← Back to all jobs
      </Link>
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        {loading && <p className="text-sm text-slate-600">Loading job...</p>}
        {error && <p className="text-sm text-rose-600">Error: {error}</p>}
        {!loading && !error && job && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-slate-900">{job.title}</h1>
              <span className="text-sm text-slate-500">|</span>
              <span className="text-sm text-slate-700">{job.company}</span>
            </div>
            <p className="text-sm text-slate-600">{job.location}</p>
            <p className="mt-3 text-slate-800">{job.description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {job.skills?.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 border border-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
            {job.url && (
              <div className="mt-3 text-sm">
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-700"
                >
                  View external listing
                </a>
              </div>
            )}

            <div className="mt-6 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h2 className="text-sm font-semibold text-slate-800">Apply</h2>
              {!user && (
                <p className="text-sm text-slate-600">
                  Please <Link to="/login" className="text-indigo-600 hover:text-indigo-700">login</Link> to apply.
                </p>
              )}
              {user && user.role !== 'user' && (
                <p className="text-sm text-slate-600">Only user accounts can apply.</p>
              )}
              {success && <p className="text-sm text-emerald-600">{success}</p>}
              {user && user.role === 'user' && (
                <>
                  <textarea
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    rows="3"
                    placeholder="Optional note to include with your application"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <button
                    type="button"
                    className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                    disabled={applying}
                    onClick={handleApply}
                  >
                    {applying ? 'Applying...' : 'Apply Now'}
                  </button>
                  {error && <p className="text-sm text-rose-600">{error}</p>}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
