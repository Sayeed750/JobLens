import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { analyzeResume } from '../services/api.js';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setSelectedFile(file ?? null);
    setError(null);
    setSuccess('');
  };

  const handleAnalyze = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess('');

    if (!selectedFile) {
      setError('Please choose a PDF resume to analyze.');
      return;
    }

    if (selectedFile.type !== 'application/pdf') {
      setError('Only PDF files are supported right now.');
      return;
    }

    try {
      setLoading(true);
      const result = await analyzeResume(selectedFile, token);
      setAnalysis({ ...result, fileName: selectedFile.name });
      setSuccess('Skills detected successfully.');
    } catch (err) {
      setAnalysis(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full max-w-4xl flex-col gap-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">You are signed in with a protected JSON Web Token.</p>
        <div className="mt-6 grid gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Name</p>
            <p className="mt-1 text-base text-slate-900">{user?.name || '--'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Email</p>
            <p className="mt-1 text-base text-slate-900">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Account created</p>
            <p className="mt-1 text-base text-slate-900">
              {user?.createdAt ? new Date(user.createdAt).toLocaleString() : '--'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">User id</p>
            <p className="mt-1 break-all text-base text-slate-900">{user?.id}</p>
          </div>
        </div>
        <p className="mt-6 text-xs text-slate-500">
          Keep your token safe. Future PDF analysis actions can reuse this session to access protected resources.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <header>
          <h2 className="text-2xl font-semibold text-slate-900">Resume Skills Scanner</h2>
          <p className="mt-2 text-sm text-slate-600">
            Upload your CV as a PDF. We will extract the text and highlight the skills we detect.
          </p>
        </header>
        <form onSubmit={handleAnalyze} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="resume"
              className="block text-sm font-medium text-slate-300"
            >
              Upload PDF
            </label>
            <input
              id="resume"
              name="resume"
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="mt-2 w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600 transition hover:border-indigo-500 hover:bg-white hover:text-indigo-600"
            />
            <p className="mt-2 text-xs text-slate-500">
              Maximum file size 5MB. We do not store your document on the server; it is processed in-memory.
            </p>
          </div>
          {selectedFile ? (
            <p className="text-sm text-slate-700">
              Selected file: <span className="font-medium text-slate-900">{selectedFile.name}</span>
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Analyzing resume...' : 'Detect skills'}
          </button>
        </form>
        <div className="mt-6 space-y-3">
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          {success ? <p className="text-sm text-emerald-600">{success}</p> : null}
        </div>
        {analysis ? (
          <div className="mt-8 space-y-6 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-slate-600">
              <span>Analysis complete</span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-500">{analysis.fileName}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Detected skills</h3>
              {analysis.skills?.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {analysis.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  We could not find any skills in this document. Try updating your resume wording.
                </p>
              )}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Resume stats</h4>
              <dl className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-center shadow-sm">
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Pages</dt>
                  <dd className="mt-1 text-base font-semibold text-slate-900">{analysis.stats.pages ?? '--'}</dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-center shadow-sm">
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Words</dt>
                  <dd className="mt-1 text-base font-semibold text-slate-900">{analysis.stats.wordCount}</dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-center shadow-sm">
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Characters</dt>
                  <dd className="mt-1 text-base font-semibold text-slate-900">{analysis.stats.characters}</dd>
                </div>
              </dl>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default Dashboard;
