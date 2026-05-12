const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const { toJSON, paginate } = require('./plugins');
const { roles } = require('../config/roles');

const moduleSchema = mongoose.Schema(
  {
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Classes' },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
    moduleName: {
      type: String,
    },
    apkName: {
      type: String,
    },
    bundleId: {
      type: String,
    },
    uploadVersion: {
      type: Number,
    },
    apkfile: {
      type: String,
    },
    apkSize: {
      type: Number,
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
moduleSchema.plugin(toJSON);
moduleSchema.plugin(paginate);


/**
 * @typedef Module
 */
const Module = mongoose.model('Module', moduleSchema);

module.exports = Module;
