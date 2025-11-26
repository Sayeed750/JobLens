const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    note: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['pending', 'invited', 'accepted', 'rejected'],
      default: 'pending',
      index: true
    },
    decisionNote: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

ApplicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application =
  mongoose.models.Application || mongoose.model('Application', ApplicationSchema);

const sanitizeApplication = (doc) => {
  const app =
    doc && typeof doc.toObject === 'function' ? doc.toObject({ getters: true }) : doc;
  if (!app) {
    return null;
  }

  const { __v, ...clean } = app;
  return clean;
};

module.exports = {
  Application,
  ApplicationSchema,
  sanitizeApplication
};
