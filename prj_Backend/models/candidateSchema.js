const mongoose = require('mongoose');

const analysisHistorySchema = new mongoose.Schema(
  {
    question: {
      type: String,
      default: '',
    },
    transcript: {
      type: String,
      default: '',
    },
    contentQuality: {
      type: Number,
      default: 0,
    },
    clarity: {
      type: Number,
      default: 0,
    },
    technicalDepth: {
      type: Number,
      default: 0,
    },
    confidence: {
      type: Number,
      default: 0,
    },
    overallReview: {
      type: String,
      default: '',
    },
    strengths: {
      type: [String],
      default: [],
    },
    improvements: {
      type: [String],
      default: [],
    },
    suggestedAnswer: {
      type: String,
      default: '',
    },
    inputMode: {
      type: String,
      default: 'text',
    },
  },
  { timestamps: true },
);

const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    profile: {
      interestOfWork: {
        type: String,
        default: '',
      },
      qualification: {
        type: String,
        default: '',
      },
      strongestLanguage: {
        type: String,
        default: '',
      },
      experience: {
        type: String,
        default: '',
      },
    },
    analysisHistory: {
      type: [analysisHistorySchema],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Candidate', candidateSchema);
