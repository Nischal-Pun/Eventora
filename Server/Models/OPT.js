const mongoose = require('mongoose');

const optSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    action:{
        type: String,
        enum: ['account-verification', 'event-booking'],
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300 // OTP expires after 5 minutes
    }
});

module.exports = mongoose.model('OPT', optSchema);
