const mongoose = require('mongoose');
const validator = require('validator');
const { toJSON, paginate } = require('./plugins');
const orderItem = require('./orderitem.model');

const subscriptionRequestSchema = mongoose.Schema(
  {
    orderList: {
        type: [orderItem],
        required: true,
        default: []
      },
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
    },
    status: {
        type: String,
        enum: ['pending','verified','canceled'],
        default: 'pending',
    },
    purchaseId: { type: String},
    totalAmount: {
        type: Number,
        required: true
    },
    gst: {
      type: Number,
      required: true
    },
    grandtotal: {
      type: Number,
      required: true
    },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    remarks: {
      type: String,
      required: function () {
        return this.status === 'verified' || this.status === 'canceled';
      }
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
subscriptionRequestSchema.plugin(toJSON);
subscriptionRequestSchema.plugin(paginate);

const SubscriptionRequest = mongoose.model('SubscriptionRequest', subscriptionRequestSchema);

module.exports = SubscriptionRequest;
