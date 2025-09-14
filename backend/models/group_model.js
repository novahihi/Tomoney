const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
    name: { type: String, required: true },
    accountNumber: { type: String, required: false },
    note: { type: String, required: false }
});

// ...
const groupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    ownerToken: { type: String, required: true, select: false },
    members: [memberSchema],
    settledTransactions: [{
        from: String,
        to: String,
        amount: Number
    }],
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Group', groupSchema);