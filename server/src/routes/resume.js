const express = require('express');
const multer = require('multer');
const authenticate = require('../middleware/auth');
const { detectSkills } = require('../utils/skillDetector');
const { extractTextFromPdf } = require('../utils/pdf');
const { User } = require('../models/User');
const { Job } = require('../models/Job');

const router = express.Router();

const buildJobSuggestions = async (skills) => {
  if (!Array.isArray(skills) || skills.length === 0) {
    return [];
  }

  const jobs = await Job.find({ skills: { $in: skills }, status: 'approved' }).lean();

  return jobs
    .map((job) => {
      const matchSkills = job.skills.filter((skill) => skills.includes(skill));
      return {
        id: job._id.toString(),
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        url: job.url,
        matchCount: matchSkills.length,
        matchSkills
      };
    })
    .sort((a, b) => {
      if (b.matchCount !== a.matchCount) {
        return b.matchCount - a.matchCount;
      }
      return a.title.localeCompare(b.title);
    })
    .slice(0, 5);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      cb(new Error('Only PDF resumes are supported.'));
      return;
    }
    cb(null, true);
  }
});

const resumeUpload = (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (err) {
      let message = err.message;
      if (err instanceof multer.MulterError) {
        message = err.code === 'LIMIT_FILE_SIZE' ? 'Resume exceeds the 5MB file size limit.' : err.message;
      }
      return res.status(400).json({ error: message });
    }
    return next();
  });
};

router.post('/analyze', authenticate, resumeUpload, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Resume PDF is required.' });
  }

  try {
    const parsed = await extractTextFromPdf(req.file.buffer);
    const text = parsed.text || '';
    const skills = detectSkills(text);

    if (req.user?.id) {
      await User.findByIdAndUpdate(
        req.user.id,
        {
          skills,
          lastAnalyzedAt: new Date()
        },
        { new: false }
      ).catch(() => {});
    }

    const jobSuggestions = await buildJobSuggestions(skills);

    const wordCount = text
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    return res.json({
      skills,
      stats: {
        pages: parsed.numpages ?? null,
        wordCount,
        characters: text.length
      },
      jobSuggestions
    });
  } catch (err) {
    console.error('Resume parse failed:', err.message);
    return res.status(422).json({ error: 'Failed to analyze the PDF. Ensure the file is a readable resume.' });
  }
});

router.get('/suggestions', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user?.id).lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const skills = Array.isArray(user.skills) ? user.skills : [];
    const jobSuggestions = await buildJobSuggestions(skills);

    return res.json({
      skills,
      jobSuggestions,
      lastAnalyzedAt: user.lastAnalyzedAt ?? null
    });
  } catch (err) {
    console.error('Failed to fetch job suggestions:', err.message);
    return res.status(500).json({ error: 'Failed to fetch job suggestions.' });
  }
});

module.exports = router;
