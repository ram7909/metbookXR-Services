const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const qaSchema = mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    answer: {
        type: String,
        required: true
    },
    option: {
      type: Array,
      required: true,
      default: []
    }
});

const examSchema = mongoose.Schema(
  {
    weight: {
      type: Number,
      required: true,
      trim: true,
      default: 5
    },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    qa: {
        type: [qaSchema],
        required: true,
        default: []
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
examSchema.plugin(toJSON);
examSchema.plugin(paginate);

const Exam = mongoose.model('Exam', examSchema);

module.exports = Exam;
