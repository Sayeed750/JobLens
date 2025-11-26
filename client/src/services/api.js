const API_BASE = '/api';

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    // Ignore JSON parse errors for empty responses.
  }

  if (!response.ok) {
    const message = data?.error || data?.message || 'Request failed';
    throw new Error(message);
  }

  return data;
};

export const registerRequest = (payload) => request('/auth/register', { method: 'POST', body: payload });

export const loginRequest = (payload) => request('/auth/login', { method: 'POST', body: payload });

export const fetchProfile = (token) => request('/auth/profile', { method: 'GET', token });

export const fetchUsers = (token) =>
  request('/admin/users?includeBlocked=true', { method: 'GET', token });

export const updateUserRole = (userId, role, token) =>
  request(`/admin/users/${userId}/role`, { method: 'PATCH', token, body: { role } });

export const setUserBlocked = (userId, blocked, token) =>
  request(`/admin/users/${userId}/block`, { method: 'PATCH', token, body: { blocked } });

export const fetchMyJobs = (token) => request('/jobs/mine', { method: 'GET', token });

export const createJob = (payload, token) =>
  request('/jobs', {
    method: 'POST',
    token,
    body: payload
  });

export const updateJob = (id, payload, token) =>
  request(`/jobs/${id}`, {
    method: 'PATCH',
    token,
    body: payload
  });

export const deleteJob = (id, token) =>
  request(`/jobs/${id}`, {
    method: 'DELETE',
    token
  });

export const fetchPendingJobs = (token) => request('/jobs/pending', { method: 'GET', token });

export const approveJob = (id, token) =>
  request(`/jobs/${id}/approve`, {
    method: 'POST',
    token
  });

export const rejectJob = (id, reason, token) =>
  request(`/jobs/${id}/reject`, {
    method: 'POST',
    token,
    body: { reason }
  });

export const analyzeResume = async (file, token) => {
  if (!file) {
    throw new Error('Resume file is required.');
  }

  const formData = new FormData();
  formData.append('resume', file);

  const response = await fetch(`${API_BASE}/resume/analyze`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.error || 'Failed to analyze resume.';
    throw new Error(message);
  }

  return data;
};

export const fetchJobSuggestions = (token) => request('/resume/suggestions', { method: 'GET', token });

export const fetchAllJobs = () => request('/jobs', { method: 'GET' });

export const fetchJobById = (id) => request(`/jobs/${id}`, { method: 'GET' });

export const applyToJob = (id, note, token) =>
  request(`/jobs/${id}/apply`, {
    method: 'POST',
    token,
    body: { note }
  });

export const fetchCompanyApplicants = (token) =>
  request('/jobs/mine/applicants', { method: 'GET', token });

export const fetchApplicationById = (id, token) =>
  request(`/jobs/applications/${id}`, { method: 'GET', token });

export const updateApplicationStatus = (id, status, note, token) =>
  request(`/jobs/applications/${id}/status`, {
    method: 'POST',
    token,
    body: { status, note }
  });

export const acceptInterviewInvite = (id, token) =>
  request(`/jobs/applications/${id}/accept`, {
    method: 'POST',
    token
  });

export const fetchMyApplications = (token) =>
  request('/jobs/applications/mine', { method: 'GET', token });

export const fetchApplicationSummary = (token) =>
  request('/jobs/applications/mine/summary', { method: 'GET', token });
