const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const qaSchema = mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  answer: {
    type: Array,
    required: true,
    default: []
  },
  correct: {
    type: String,
    required: true,
  },
  studentAnswer: {
    type: Array,
    required: true,
    default: []
  },
  isCorrect: {
    type: Boolean
  },
  attempts: {
    type: Number,
    default: 0
  }
});
const scoreSchema = mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    schoolId: { type: mongoose.Schema.Types.ObjectId,ref: 'School'},
    qa: {
      type: [qaSchema],
      required: true,
      default: []
    },
    score: {
      type: String,
      required: true,
      default: '0'
    },
    chapterName: {
      type: String,
      required: true,
    },
    topicName: {
      type: String,
      required: true,
    },
    subjectName: {
      type: String,
      required: true,
    },
    className: {
      type: Number,
      required: true,
    },
    totalScore: {
      type: String,
      required: true,
      default: '0'
    },
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
scoreSchema.plugin(toJSON);
scoreSchema.plugin(paginate);

const Score = mongoose.model('Score', scoreSchema);

module.exports = Score;
