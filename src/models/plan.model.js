const mongoose = require('mongoose');
const validator = require('validator');
const { toJSON, paginate } = require('./plugins');
const config = require('../config/config');

const planSchema = mongoose.Schema(
  {
    planname: {
      type: String,
      required: true
    },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Classes' },
   /* planType: {
      type: String,
      required: true,
    },
    planDuration: {
      type: String,
      enum: ['Default','Fixed'],
      required: true,
    },*/
    monthlyprice: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['activated','deactivated'],
      default: 'activated',
      required: true
    },
    description:{
      type: String,
      required: true
    },
  /*  planStartDate: {
    type: Date,
    required: function () {
      return this.planDuration === 'Fixed';
    },
  },
  planEndDate: {
    type: Date,
    required: function () {
      return this.planDuration === 'Fixed';
    },
  },*/
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
planSchema.plugin(toJSON);
planSchema.plugin(paginate);


// planSchema.pre('save', async function (next) {
//   const plan = this;
//   if (plan.planDuration != 'Fixed') {
//     plan.remove('planStartDate');
//     plan.remove('planEndDate');
//   }
//   next();
// });


const Plan = mongoose.model('Plan', planSchema);

module.exports = Plan;
