const mongoose = require('mongoose');
const validator = require('validator');
const { toJSON, paginate } = require('./plugins');
const config = require('../config/config');

const schoolSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    contactName: {
      type: String,
      required: true,
    },
    mobileNumber: {
      type: String,
      required: true,
    },
    alternateMobileNumber: {
      type: String,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error('Invalid email');
        }
      },
    },
    status: {
      type: String,
      enum: [config.schoolStatus.pending, config.schoolStatus.activated, config.schoolStatus.deactivated],
      default: config.schoolStatus.pending,
    },
    deviceUser: {
      type: String,
    },
    saveScore: {
      type: Boolean,
      required: true,
    },
    deviceUserLimit: {
      type: Number,
    },
    tokenExpiryDays: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
schoolSchema.plugin(toJSON);
schoolSchema.plugin(paginate);

/**
 * Check if email is taken
 * @param {string} email - The user's email
 * @param {ObjectId} [excludeUserId] - The id of the school to be excluded
 * @returns {Promise<boolean>}
 */
schoolSchema.statics.isEmailTaken = async function (email, excludeUserId) {
  const school = await this.findOne({ email, _id: { $ne: excludeUserId } });
  return !!school;
};

const School = mongoose.model('School', schoolSchema);

module.exports = School;
