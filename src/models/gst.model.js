const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const gstSchema = mongoose.Schema(
  {
    rate: {
        type: Number,
        required: true
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
gstSchema.plugin(toJSON);
gstSchema.plugin(paginate);

const TaxRate = mongoose.model('taxRate', gstSchema);

module.exports = TaxRate;
