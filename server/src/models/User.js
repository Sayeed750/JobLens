const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    skills: {
      type: [String],
      default: []
    },
    role: {
      type: String,
      enum: ['user', 'company', 'admin'],
      default: 'user'
    },
    isBlocked: {
      type: Boolean,
      default: false
    },
    lastAnalyzedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

const sanitizeUser = (userDoc) => {
  const user =
    userDoc && typeof userDoc.toObject === 'function'
      ? userDoc.toObject({ getters: true })
      : userDoc;

  if (!user) {
    return null;
  }

  const { passwordHash, __v, ...safeUser } = user;
  return safeUser;
};

module.exports = {
  User,
  UserSchema,
  sanitizeUser
};
