const mongoose = require('mongoose');

const groupExpenseSchema = new mongoose.Schema({
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    paidBy: { type: mongoose.Schema.Types.ObjectId, required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId }],
    date: { type: Date, default: Date.now },
    note: { type: String },
});

module.exports = mongoose.model('GroupExpense', groupExpenseSchema);