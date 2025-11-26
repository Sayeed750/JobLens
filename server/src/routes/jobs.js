const express = require('express');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const { Job, sanitizeJob } = require('../models/Job');
const { Application, sanitizeApplication } = require('../models/Application');
const { User, sanitizeUser } = require('../models/User');

const router = express.Router();

const cleanSkills = (skills = []) =>
  Array.isArray(skills)
    ? skills
        .map((skill) => (skill || '').toString().trim())
        .filter(Boolean)
    .slice(0, 25)
    : [];

const ensureOwnerOrAdmin = (job, user) => {
  if (!job) return false;
  if (user.role === 'admin') return true;
  return job.postedBy?.toString() === user.id;
};

router.get('/', async (req, res) => {
  const jobs = await Job.find({ status: 'approved' }).sort({ createdAt: -1 }).lean();
  return res.json({ jobs: jobs.map(sanitizeJob) });
});

router.get('/pending', authenticate, requireRole('admin'), async (req, res) => {
  const jobs = await Job.find({ status: 'pending' }).sort({ createdAt: -1 }).lean();
  return res.json({ jobs: jobs.map(sanitizeJob) });
});

router.get('/mine', authenticate, requireRole('company', 'admin'), async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user.id })
    .sort({ createdAt: -1 })
    .lean();
  return res.json({ jobs: jobs.map(sanitizeJob) });
});

router.post('/', authenticate, requireRole('company', 'admin'), async (req, res) => {
  const { title, company, location, description, skills, url } = req.body || {};

  if (!title || !company || !location || !description) {
    return res
      .status(400)
      .json({ error: 'Title, company, location, and description are required.' });
  }

  const normalizedSkills = cleanSkills(skills);
  if (!normalizedSkills.length) {
    return res.status(400).json({ error: 'At least one skill is required.' });
  }

  const autoApprove = req.user.role === 'admin';
  const job = await Job.create({
    title: title.trim(),
    company: company.trim(),
    location: location.trim(),
    description: description.trim(),
    skills: normalizedSkills,
    url: url?.trim(),
    status: autoApprove ? 'approved' : 'pending',
    postedBy: req.user.id,
    approvedBy: autoApprove ? req.user.id : undefined,
    approvedAt: autoApprove ? new Date() : undefined
  });

  return res
    .status(autoApprove ? 201 : 202)
    .json({
      job: sanitizeJob(job),
      message: autoApprove ? 'Job posted.' : 'Job submitted for admin review.'
    });
});

router.patch('/:id', authenticate, requireRole('company', 'admin'), async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!ensureOwnerOrAdmin(job, req.user)) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  const { title, company, location, description, skills, url } = req.body || {};

  if (title) job.title = title.trim();
  if (company) job.company = company.trim();
  if (location) job.location = location.trim();
  if (description) job.description = description.trim();
  if (skills) job.skills = cleanSkills(skills);
  if (url !== undefined) job.url = url?.toString().trim() || undefined;

  if (req.user.role === 'company') {
    job.status = 'pending';
    job.approvedBy = undefined;
    job.approvedAt = undefined;
    job.rejectionReason = undefined;
  }

  await job.save();
  return res.json({ job: sanitizeJob(job) });
});

router.delete('/:id', authenticate, requireRole('company', 'admin'), async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!ensureOwnerOrAdmin(job, req.user)) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  await job.deleteOne();
  return res.status(204).send();
});

router.post('/:id/approve', authenticate, requireRole('admin'), async (req, res) => {
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    {
      status: 'approved',
      approvedBy: req.user.id,
      approvedAt: new Date(),
      rejectionReason: ''
    },
    { new: true }
  );

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  return res.json({ job: sanitizeJob(job) });
});

router.post('/:id/reject', authenticate, requireRole('admin'), async (req, res) => {
  const { reason } = req.body || {};
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    {
      status: 'rejected',
      approvedBy: req.user.id,
      approvedAt: new Date(),
      rejectionReason: reason?.trim()
    },
    { new: true }
  );

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  return res.json({ job: sanitizeJob(job) });
});

router.post('/:id/apply', authenticate, requireRole('user'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'approved' }).lean();
  if (!job) {
    return res.status(404).json({ error: 'Job not found or not open for applications.' });
  }

  const note = req.body?.note?.toString().trim() || '';
  try {
    const application = await Application.findOneAndUpdate(
      { job: job._id, applicant: req.user.id },
      { $set: { note } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ application: sanitizeApplication(application) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'You have already applied to this job.' });
    }
    return res.status(500).json({ error: 'Failed to submit application.' });
  }
});

router.get('/:id', async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'approved' }).lean();
  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }
  return res.json({ job: sanitizeJob(job) });
});

router.get('/mine/applicants', authenticate, requireRole('company', 'admin'), async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user.id }).select('_id title company status').lean();
  const jobIdMap = new Map(jobs.map((j) => [j._id.toString(), j]));
  const jobIds = Array.from(jobIdMap.keys());

  if (!jobIds.length) {
    return res.json({ applications: [] });
  }

  const applications = await Application.find({ job: { $in: jobIds } })
    .populate({ path: 'applicant', select: 'name email role' })
    .populate({ path: 'job', select: 'title company status' })
    .sort({ createdAt: -1 })
    .lean();

  const sanitized = applications.map((app) => ({
    ...sanitizeApplication(app),
    applicant: sanitizeUser(app.applicant),
    job: sanitizeJob(app.job)
  }));

  return res.json({ applications: sanitized });
});

router.get('/applications/mine', authenticate, async (req, res) => {
  const applications = await Application.find({ applicant: req.user.id })
    .populate({ path: 'job', select: 'title company location status' })
    .sort({ createdAt: -1 })
    .lean();

  const sanitized = applications.map((app) => ({
    ...sanitizeApplication(app),
    job: sanitizeJob(app.job)
  }));

  return res.json({ applications: sanitized });
});

router.get('/applications/mine/summary', authenticate, async (req, res) => {
  const invitedCount = await Application.countDocuments({
    applicant: req.user.id,
    status: 'invited'
  });
  return res.json({ invitedCount });
});

router.post('/applications/:id/accept', authenticate, requireRole('user'), async (req, res) => {
  const application = await Application.findById(req.params.id).populate({
    path: 'job',
    select: 'title company location status postedBy'
  });

  if (!application) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  if (application.applicant?.toString() !== req.user.id.toString()) {
    return res.status(403).json({ error: 'Unauthorized to update this application.' });
  }

  if (application.status !== 'invited') {
    return res.status(400).json({ error: 'Only invited applications can be accepted.' });
  }

  application.status = 'accepted';
  await application.save();

  return res.json({
    application: {
      ...sanitizeApplication(application),
      job: sanitizeJob(application.job)
    }
  });
});

router.get('/applications/:id', authenticate, requireRole('company', 'admin'), async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate({ path: 'applicant', select: 'name email role skills lastAnalyzedAt' })
    .populate({ path: 'job', select: 'title company status postedBy' })
    .lean();

  if (!application) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  if (
    req.user.role !== 'admin' &&
    application.job?.postedBy?.toString() !== req.user.id.toString()
  ) {
    return res.status(403).json({ error: 'Unauthorized to view this application.' });
  }

  return res.json({
    application: {
      ...sanitizeApplication(application),
      applicant: sanitizeUser(application.applicant),
      job: sanitizeJob(application.job)
    }
  });
});

router.post(
  '/applications/:id/status',
  authenticate,
  requireRole('company', 'admin'),
  async (req, res) => {
    try {
      const { status, note } = req.body || {};
      if (!['pending', 'invited', 'accepted', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status.' });
      }

      const application = await Application.findById(req.params.id).populate('job');
      if (!application) {
        return res.status(404).json({ error: 'Application not found.' });
      }

      if (
        req.user.role !== 'admin' &&
        application.job?.postedBy?.toString() !== req.user.id.toString()
      ) {
        return res.status(403).json({ error: 'Unauthorized to update this application.' });
      }

      application.status = status;
      application.decisionNote = note?.toString().trim() || '';
      await application.save();

      await application.populate([
        { path: 'applicant', select: 'name email role skills lastAnalyzedAt' },
        { path: 'job', select: 'title company status postedBy' }
      ]);

      return res.json({
        application: {
          ...sanitizeApplication(application),
          applicant: sanitizeUser(application.applicant),
          job: sanitizeJob(application.job)
        }
      });
    } catch (err) {
      console.error('Failed to update application status', err);
      return res.status(500).json({ error: 'Failed to update application status.' });
    }
  }
);

module.exports = router;
