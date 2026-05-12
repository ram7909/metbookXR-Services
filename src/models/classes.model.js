const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const classesSchema = mongoose.Schema(
  {
    name: {  
        type: String,
        required: true
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
classesSchema.plugin(toJSON);
classesSchema.plugin(paginate);

const Classes = mongoose.model('Classes', classesSchema);

module.exports = Classes;
