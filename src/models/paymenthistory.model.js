const mongoose = require('mongoose');
const validator = require('validator');
const { toJSON, paginate } = require('./plugins');

const paymentHistorySchema = mongoose.Schema(
  {
    subscriptionRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionRequest' },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error('Invalid email');
        }
      },
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
paymentHistorySchema.plugin(toJSON);
paymentHistorySchema.plugin(paginate);

const PaymentHistory = mongoose.model('Paymenthistory', paymentHistorySchema);

module.exports = PaymentHistory;
