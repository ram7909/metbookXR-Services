const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const activeDeviceInfo = mongoose.Schema(
  {
    operationTime: {
      type: Number,
      required: true,
      default: 0,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
    },
    operationId: {
      type: String,
      unique: true,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
activeDeviceInfo.plugin(toJSON);
activeDeviceInfo.plugin(paginate);

const ActiveDeviceInfo = mongoose.model('ActiveDeviceInfo', activeDeviceInfo);

module.exports = ActiveDeviceInfo;
