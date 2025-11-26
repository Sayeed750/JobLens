import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchJobSuggestions } from '../services/api.js';

const SuggestedJobs = () => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [skills, setSkills] = useState([]);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState(null);
  const [jobSuggestions, setJobSuggestions] = useState([]);

  useEffect(() => {
    let isActive = true;

    const loadSuggestions = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchJobSuggestions(token);
        if (!isActive) {
          return;
        }
        setSkills(Array.isArray(data.skills) ? data.skills : []);
        setJobSuggestions(Array.isArray(data.jobSuggestions) ? data.jobSuggestions : []);
        setLastAnalyzedAt(data.lastAnalyzedAt ?? null);
      } catch (err) {
        if (isActive) {
          setError(err.message);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    if (token) {
      loadSuggestions();
    }

    return () => {
      isActive = false;
    };
  }, [token]);

  const formattedLastAnalyzedAt = useMemo(() => {
    if (!lastAnalyzedAt) {
      return null;
    }
    try {
      return new Date(lastAnalyzedAt).toLocaleString();
    } catch (err) {
      return null;
    }
  }, [lastAnalyzedAt]);

  return (
    <div className="flex w-full max-w-4xl flex-col gap-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <header>
          <h1 className="text-3xl font-semibold text-slate-900">Suggested Jobs</h1>
          <p className="mt-2 text-sm text-slate-600">
            These suggestions are based on the skills detected from your most recent resume analysis.
          </p>
          {formattedLastAnalyzedAt ? (
            <p className="mt-1 text-xs text-slate-500">Last analyzed: {formattedLastAnalyzedAt}</p>
          ) : null}
        </header>

        {loading ? (
          <div className="mt-8 flex h-32 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
            <span className="animate-pulse text-sm text-slate-500">Loading suggested roles...</span>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {error ? (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
            ) : jobSuggestions.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
                <p>
                  We do not have any job matches for you yet. Upload your resume from the dashboard to detect skills and
                  generate personalized suggestions.
                </p>
              </div>
            ) : (
              <>
                {skills.length ? (
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">Matched skills</h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
                <div className="grid gap-4">
                  {jobSuggestions.map((job) => (
                    <article
                      key={job.id}
                      className="rounded-xl border border-slate-200 bg-white p-6 text-slate-800 transition hover:border-indigo-200 hover:shadow-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
                        <span className="text-sm text-slate-400">|</span>
                        <span className="text-sm text-indigo-700">{job.company}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{job.location}</p>
                      <p className="mt-4 text-sm text-slate-700">{job.description}</p>
                      {job.matchSkills?.length ? (
                        <div className="mt-3 flex flex-wrap gap-2 text-sm">
                          {job.matchSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-inset ring-emerald-100"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs uppercase tracking-wide text-slate-500">
                        <span>Matches found: {job.matchCount}</span>
                        {job.url ? (
                          <>
                            <span className="text-slate-600">|</span>
                            <a
                              href={job.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 transition hover:text-indigo-500"
                            >
                              View listing
                            </a>
                          </>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default SuggestedJobs;
