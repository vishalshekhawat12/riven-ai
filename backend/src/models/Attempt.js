'use strict';

const mongoose = require('mongoose');

const roundSchema = new mongoose.Schema({
  key: {
    type: String,
    enum: ['aptitude', 'core', 'dsa', 'interview'],
    required: true
  },
  skipped: {
    type: Boolean,
    default: false
  },
  difficulty: {
    type: String,
    default: ''
  },
  questionCount: {
    type: Number,
    min: 0,
    required: true
  },
  correct: {
    type: Number,
    min: 0,
    required: true
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  durationSec: {
    type: Number,
    min: 0,
    default: 0
  }
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['drive', 'interview', 'rapidfire'],
    required: true
  },
  track: {
    type: String,
    enum: ['mnc', 'startup'],
    required: true
  },
  rounds: {
    type: [roundSchema],
    required: true,
    validate: {
      validator: rounds => rounds.length > 0 && rounds.length <= 4,
      message: 'An attempt must contain between one and four rounds.'
    }
  },
  overallScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  speech: {
    fillerTotal: { type: Number, min: 0 },
    fillerByWord: { type: Map, of: { type: Number, min: 0 } },
    wpm: { type: Number, min: 0, max: 1000 },
    clarityScore: { type: Number, min: 0, max: 100 }
  },
  star: {
    situation: Boolean,
    task: Boolean,
    action: Boolean,
    result: Boolean
  },
  feedback: {
    strengths: { type: [String], default: undefined },
    improvements: { type: [String], default: undefined }
  },
  imported: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

attemptSchema.index({ user: 1, createdAt: -1 });

// Controllers set this server-only marker after JWT auth; documents cannot be saved for another owner.
attemptSchema.pre('save', function enforceAttemptOwner() {
  const authenticatedUserId = this.$locals.authenticatedUserId;
  if (!authenticatedUserId || String(this.user) !== String(authenticatedUserId)) {
    const error = new Error('Attempt ownership does not match the authenticated user.');
    error.status = 403;
    throw error;
  }
});

module.exports = mongoose.model('Attempt', attemptSchema);
