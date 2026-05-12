const mongoose = require('mongoose');
//const validator = require('validator');
const { toJSON, paginate } = require('./plugins');
//const config = require('../config/config');

const softwareSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['tablet', 'vr'],
            required: true
        },
        latestVersion: {
            type: Number,
            required: true
        },
        fileUrl: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true,
    }
);

// add plugin that converts mongoose to json
softwareSchema.plugin(toJSON);
softwareSchema.plugin(paginate);



const Software = mongoose.model('SoftwareInfo', softwareSchema);

module.exports = Software;
