const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    company: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    skills: {
      type: [String],
      required: true,
      default: []
    },
    url: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: {
      type: Date
    },
    rejectionReason: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

const Job = mongoose.models.Job || mongoose.model('Job', JobSchema);

const sanitizeJob = (jobDoc) => {
  const job =
    jobDoc && typeof jobDoc.toObject === 'function'
      ? jobDoc.toObject({ getters: true })
      : jobDoc;

  if (!job) {
    return null;
  }

  const { __v, ...clean } = job;
  return clean;
};

module.exports = {
  Job,
  JobSchema,
  sanitizeJob
};
