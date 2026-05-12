const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');

const accountSchema = mongoose.Schema(
  {
    name: {  
        type: String,
        required: true
    }, 
    number: {
        type: Number,
        required: true,
        unique: true
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
accountSchema.plugin(toJSON);
accountSchema.plugin(paginate);

const Account = mongoose.model('account', accountSchema);

module.exports = Account;
