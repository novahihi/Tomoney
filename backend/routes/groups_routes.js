const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// ====== MODEL IMPORTS ======
const Group = require('../models/group_model');
const GroupExpense = require('../models/groupexpenses_model');

// ======================== NHÓM (GROUP) =========================

// Tạo nhóm mới
// POST /api/groups
router.post('/', async (req, res) => {
    try {
        const { name, creatorName, creatorAccountNumber, creatorNote } = req.body;
        if (!name || !creatorName) {
            return res.status(400).json({ message: 'Vui lòng nhập tên nhóm và tên của bạn.' });
        }

        const ownerToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = await bcrypt.hash(ownerToken, 10);

        const newGroup = new Group({
            name: name,
            ownerToken: hashedToken,
            members: [{ name: creatorName, accountNumber: creatorAccountNumber, note: creatorNote }]
        });

        const savedGroup = await newGroup.save();
        res.status(201).json({
            message: 'Tạo nhóm thành công!',
            group: savedGroup,
            ownerToken: ownerToken
        });
    } catch (error) {
        console.error('Lỗi khi tạo nhóm:', error);
        res.status(500).json({ message: 'Đã có lỗi xảy ra trên server.' });
    }
});

// Lấy thông tin nhóm
// GET /api/groups/:groupId
router.get('/:groupId', async (req, res) => {
    try {
        const groupId = req.params.groupId;
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ message: 'Không tìm thấy nhóm này.' });
        }

        const expenses = await GroupExpense.find({ group: groupId });
        const membersWithTotalSpent = group.members.map(member => {
            const spentByMember = expenses.filter(expense => expense.paidBy.equals(member._id));
            const totalSpent = spentByMember.reduce((sum, expense) => sum + expense.amount, 0);
            return { ...member.toObject(), totalSpent };
        });

        res.status(200).json({ ...group.toObject(), members: membersWithTotalSpent, expenses });
    } catch (error) {
        console.error('Lỗi khi lấy thông tin nhóm:', error);
        res.status(500).json({ message: 'Đã có lỗi xảy ra trên server.' });
    }
});

// ===================== THÀNH VIÊN (MEMBER) =====================

// Thêm thành viên
// POST /api/groups/:groupId/members
router.post('/:groupId/members', async (req, res) => {
    try {
        const group = await Group.findById(req.params.groupId);
        if (!group) return res.status(404).json({ message: 'Không tìm thấy nhóm.' });
        
        const { name, accountNumber, note } = req.body;
        if (!name) return res.status(400).json({ message: 'Tên thành viên là bắt buộc.' });

        group.members.push({ name, accountNumber, note });
        const updatedGroup = await group.save();
        res.status(200).json(updatedGroup);
    } catch (error) {
        console.error('Lỗi khi thêm thành viên:', error);
        res.status(500).json({ message: 'Lỗi server khi thêm thành viên.' });
    }
});

// Sửa thành viên
// PUT /api/groups/:groupId/members/:memberId
router.put('/:groupId/members/:memberId', async (req, res) => {
    try {
        const { groupId, memberId } = req.params;
        const { name, accountNumber, note } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Tên thành viên là bắt buộc.' });
        }

        const group = await Group.findOneAndUpdate(
            { "_id": groupId, "members._id": memberId },
            { 
                "$set": {
                    "members.$.name": name,
                    "members.$.accountNumber": accountNumber,
                    "members.$.note": note
                }
            },
            { new: true }
        );

        if (!group) {
            return res.status(404).json({ message: 'Không tìm thấy nhóm hoặc thành viên.' });
        }

        res.status(200).json(group);

    } catch (error) {
        console.error('Lỗi khi sửa thành viên:', error);
        res.status(500).json({ message: 'Lỗi server khi sửa thành viên.' });
    }
});

// Xóa thành viên
// DELETE /api/groups/:groupId/members/:memberId
router.delete('/:groupId/members/:memberId', async (req, res) => {
    try {
        const { groupId, memberId } = req.params;

        // Bước 1: Xóa tất cả các khoản chi có liên quan đến thành viên này
        // (Hoặc là người trả, hoặc là người tham gia)
        await GroupExpense.deleteMany({
            group: groupId,
            $or: [
                { paidBy: memberId },
                { participants: memberId }
            ]
        });

        // Bước 2: Xóa thành viên đó khỏi nhóm
        const updatedGroup = await Group.findByIdAndUpdate(
            groupId,
            { $pull: { members: { _id: memberId } } },
            { new: true }
        );

        if (!updatedGroup) {
            return res.status(404).json({ message: 'Không tìm thấy nhóm.' });
        }

        res.status(200).json(updatedGroup);

    } catch (error) {
        console.error('Lỗi khi xóa thành viên:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa thành viên.' });
    }
});


// ==================== KHOẢN CHI (EXPENSE) ======================

// Thêm khoản chi
// POST /api/groups/:groupId/expenses
router.post('/:groupId/expenses', async (req, res) => {
    try {
        const groupId = req.params.groupId;
        const { description, amount, paidBy, participants, note, date } = req.body;

        // Kiểm tra dữ liệu đầu vào cơ bản
        if (!description || !amount || !paidBy || !participants || participants.length === 0) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ các thông tin bắt buộc.' });
        }

        // Tạo một khoản chi mới
        const newExpense = new GroupExpense({
            group: groupId,
            description,
            amount,
            paidBy,
            participants,
            note,
            date: date || Date.now()
        });

        // Lưu vào database
        await newExpense.save();

        // Phản hồi thành công
        res.status(201).json({ message: 'Thêm khoản chi thành công!', expense: newExpense });

    } catch (error) {
        console.error('Lỗi khi thêm khoản chi:', error);
        res.status(500).json({ message: 'Đã có lỗi xảy ra trên server.' });
    }
});

// Sửa khoản chi
// PUT /api/groups/:groupId/expenses/:expenseId
router.put('/:groupId/expenses/:expenseId', async (req, res) => {
    try {
        const { expenseId } = req.params;
        const { description, amount, paidBy, participants, note } = req.body;

        if (!description || !amount || !paidBy || !participants || participants.length === 0) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin.' });
        }

        const updatedExpense = await GroupExpense.findByIdAndUpdate(
            expenseId,
            { description, amount, paidBy, participants, note },
            { new: true } // Tùy chọn này để lệnh trả về document sau khi đã cập nhật
        );

        if (!updatedExpense) {
            return res.status(404).json({ message: 'Không tìm thấy khoản chi này.' });
        }

        res.status(200).json({ message: 'Cập nhật khoản chi thành công!', expense: updatedExpense });

    } catch (error) {
        console.error('Lỗi khi cập nhật khoản chi:', error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật khoản chi.' });
    }
});

// Xóa khoản chi
// DELETE /api/groups/:groupId/expenses/:expenseId
router.delete('/:groupId/expenses/:expenseId', async (req, res) => {
    try {
        const { expenseId } = req.params;

        const deletedExpense = await GroupExpense.findByIdAndDelete(expenseId);

        if (!deletedExpense) {
            return res.status(404).json({ message: 'Không tìm thấy khoản chi để xóa.' });
        }

        res.status(200).json({ message: 'Xóa khoản chi thành công!' });

    } catch (error) {
        console.error('Lỗi khi xóa khoản chi:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa khoản chi.' });
    }
});

// ===============================================================
// ===================== TỔNG KẾT (SETTLE) =======================
// ===============================================================

// Tính toán tổng kết
// GET /api/groups/:groupId/settle
router.get('/:groupId/settle', async (req, res) => {
    try {
        const groupId = req.params.groupId;
        const group = await Group.findById(groupId);

        // Nếu không tìm thấy nhóm, dừng lại và báo lỗi ngay
        if (!group) {
            return res.status(404).json({ message: 'Không tìm thấy nhóm.' });
        }

        const expenses = await GroupExpense.find({ group: groupId });

        // 1. Tính toán số dư cho mỗi thành viên
        const balances = new Map();
        group.members.forEach(member => {
            balances.set(member._id.toString(), { name: member.name, balance: 0 });
        });

        expenses.forEach(expense => {
            const amount = expense.amount;
            const payerId = expense.paidBy.toString();
            const numParticipants = expense.participants.length;

            if (numParticipants > 0) {
                const share = amount / numParticipants;
                // Cộng tiền cho người trả (vì họ đã cho vay)
                balances.get(payerId).balance += amount;
                // Trừ nợ cho những người tham gia
                expense.participants.forEach(participantId => {
                    balances.get(participantId.toString()).balance -= share;
                });
            }
        });

        // 2. Tách ra người cho vay và người nợ
        const creditors = [];
        const debtors = [];
        balances.forEach((value, key) => {
            if (value.balance > 0.01) {
                creditors.push({ id: key, name: value.name, amount: value.balance });
            } else if (value.balance < -0.01) {
                debtors.push({ id: key, name: value.name, amount: -value.balance });
            }
        });

        // 3. Tạo các giao dịch để giải quyết nợ
        const transactions = [];
        let i = 0, j = 0;
        while (i < creditors.length && j < debtors.length) {
            const creditor = creditors[i];
            const debtor = debtors[j];
            const amountToSettle = Math.min(creditor.amount, debtor.amount);

            transactions.push({
                from: debtor.name,
                to: creditor.name,
                amount: amountToSettle
            });

            creditor.amount -= amountToSettle;
            debtor.amount -= amountToSettle;

            if (creditor.amount < 0.01) i++;
            if (debtor.amount < 0.01) j++;
        }

        // 4. Tính tổng số tiền của chuyến đi
        const totalTripAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);

        res.status(200).json({
        transactions: transactions,
        totalTripAmount: totalTripAmount,
        settledTransactions: group.settledTransactions || [] 
});

    } catch (error) {
        console.error("Lỗi khi tính toán tổng kết:", error);
        res.status(500).json({ message: 'Lỗi server khi tính toán.' });
    }
});

// API ĐÁNH DẤU GIAO DỊCH LÀ ĐÃ THANH TOÁN
router.post('/:groupId/settle/toggle', async (req, res) => {
    try {
        const groupId = req.params.groupId;
        const ownerToken = req.headers['x-owner-token'];
        const { transaction, isChecked } = req.body;

        if (!ownerToken) {
            return res.status(401).json({ message: 'Yêu cầu cần có token của chủ nhóm.' });
        }

        const group = await Group.findById(groupId).select('+ownerToken');
        if (!group) {
            return res.status(404).json({ message: 'Không tìm thấy nhóm.' });
        }

        const isOwner = await bcrypt.compare(ownerToken, group.ownerToken);
        if (!isOwner) {
            return res.status(403).json({ message: 'Bạn không có quyền thực hiện hành động này.' });
        }

        if (isChecked) {
            await Group.updateOne({ _id: groupId }, { $addToSet: { settledTransactions: transaction } });
        } else {
            await Group.updateOne({ _id: groupId }, { $pull: { settledTransactions: transaction } });
        }

        res.status(200).json({ message: 'Cập nhật trạng thái thành công!' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server.' });
    }
});

// ======================== EXPORT ROUTER ========================

module.exports = router;