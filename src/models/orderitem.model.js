const mongoose = require('mongoose');
const orderItem = mongoose.Schema({
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' }, 
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Classes' },
    year: {
        type: Number,
        required: true
    }, 
    amount: {
        type: Number,
        required: true
    },
    gradeName: {
        type: String,
        required: true 
    },
    planName: {
        type: String,
        required: true 
    },
    detail: {
        type: String
    }
});

module.exports = orderItem;