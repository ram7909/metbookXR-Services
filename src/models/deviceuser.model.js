const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');
const { roles, rolesTypes } = require('../config/roles');
const deviceUserSchema = mongoose.Schema(
  {
    role: {
      type: String,
      enum: roles,
      default: rolesTypes.DEVICE,
    },
    username: {
      type: String,
      required: true,
    },
    schoolId:{
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'School',
      required: true
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
deviceUserSchema.plugin(toJSON);
deviceUserSchema.plugin(paginate);

/**
 * Check if username is taken
 * @param {string} username - The deviceUser's username
 * @param {ObjectId} [excludeUserId] - The id of the deviceUser to be excluded
 * @returns {Promise<boolean>}
 */
deviceUserSchema.statics.isUsernameTaken = async function (username, excludeUserId) {
  const deviceUser = await this.findOne({ username, _id: { $ne: excludeUserId } });
  return !!deviceUser;
};


const DeviceUser = mongoose.model('DeviceUser', deviceUserSchema);

module.exports = DeviceUser;
