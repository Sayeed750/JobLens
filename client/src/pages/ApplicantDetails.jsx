import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchApplicationById, updateApplicationStatus } from '../services/api.js';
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

const ApplicantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApplicationById(id, token);
      setApplication(data.application);
      setNote(data.application?.decisionNote || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === 'company') {
      load();
    }
  }, [id, token, user]);

  const updateStatus = async (status) => {
    setSaving(true);
    setError(null);
    setSuccess('');
    try {
      const updated = await updateApplicationStatus(id, status, note, token);
      setApplication(updated.application);
      setSuccess(
        status === 'invited'
          ? 'Interview invite sent successfully.'
          : status === 'rejected'
            ? 'Application rejected.'
            : 'Status updated.'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== 'company') {
    return (
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h1 className="text-xl font-semibold text-slate-900">Applicant</h1>
        <p className="mt-2 text-sm text-slate-600">Only company accounts can view applicants.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/company/applicants" className="text-sm text-indigo-600 hover:text-indigo-700">
          ← Back to applicants
        </Link>
        <Link to={`/jobs/${application?.job?._id || ''}`} className="text-sm text-slate-600 hover:text-slate-800">
          View job
        </Link>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        {loading && <p className="text-sm text-slate-600">Loading application...</p>}
        {error && <p className="text-sm text-rose-600">Error: {error}</p>}
        {success && <p className="text-sm text-emerald-600">{success}</p>}
        {!loading && !error && application && (
          <>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold text-slate-900">{application.applicant?.name || '—'}</h1>
                <StatusBadge status={application.status} />
              </div>
              <p className="text-sm text-slate-600">{application.applicant?.email}</p>

            <div className="mt-3">
              <h2 className="text-sm font-semibold text-slate-800">Skills</h2>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {application.applicant?.skills?.length ? (
                  application.applicant.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 border border-slate-200"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">No skills on record.</span>
                )}
              </div>
            </div>

            <div className="mt-3">
              <h2 className="text-sm font-semibold text-slate-800">Applicant Note</h2>
              <p className="mt-1 text-sm text-slate-700">
                {application.note ? application.note : <span className="text-slate-500">No note provided.</span>}
              </p>
            </div>

            <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-800">Decision</h3>
              <textarea
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                rows="3"
                placeholder="Optional note for the candidate"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus('invited')}
                  className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  Call for Interview
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus('rejected')}
                  className="rounded border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ApplicantDetails;
