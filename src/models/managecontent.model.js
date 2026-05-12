const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const { toJSON, paginate } = require('./plugins');
const { roles } = require('../config/roles');

const manageContentSchema = mongoose.Schema(
  {
    grade: {
      type: String,
      required: true
    },
    subject: {
      type: String,
    },
    chapter: {
      type: String,
    },
    chapterName: {
      type: String,
    },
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
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
manageContentSchema.plugin(toJSON);
manageContentSchema.plugin(paginate);


/**
 * @typedef ManageContent
 */
const ManageContent = mongoose.model('Apkinfo', manageContentSchema);

module.exports = ManageContent;
