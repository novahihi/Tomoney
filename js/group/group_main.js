// File: js/group.js (đã tái cấu trúc)

import * as api from './group_api.js';
import * as ui from './group_ui.js';

let currentGroupData;

// Hàm chính để tải và làm mới tất cả dữ liệu
async function refreshData(groupId) {
    try {
        const { groupData, settlementData } = await api.getGroupData(groupId);
        currentGroupData = groupData;
        ui.displayGroupDetails(groupData, settlementData);
    } catch (error) {
        console.error('Lỗi khi làm mới dữ liệu:', error);
        alert(error.message);
    }
}

// Hàm chính chạy khi trang được tải
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const groupId = params.get('id');

    if (!groupId) {
        alert('Không tìm thấy ID của nhóm.');
        window.location.href = 'index.html';
        return;
    }

    setupEventListeners(groupId);
    refreshData(groupId);
});

// HÀM GOM TẤT CẢ CÁC EVENT LISTENER (PHIÊN BẢN HOÀN CHỈNH)
function setupEventListeners(groupId) {
    // Xử lý chuyển tab
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const viewId = link.getAttribute('data-view');
            document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            link.classList.add('active');
            document.getElementById(viewId).classList.add('active');
        });
    });

    // Xử lý mở/đóng modals
    const modals = {
        addMember: document.getElementById('add-member-modal'),
        addExpense: document.getElementById('add-expense-modal'),
        editMember: document.getElementById('edit-member-modal'),
        editExpense: document.getElementById('edit-expense-modal'),
    };
    document.getElementById('add-member-btn').addEventListener('click', () => modals.addMember.style.display = 'block');
    document.getElementById('add-expense-btn').addEventListener('click', () => modals.addExpense.style.display = 'block');
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => Object.values(modals).forEach(m => { if(m) m.style.display = 'none' }));
    });
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) event.target.style.display = 'none';
    });

    // --- FORM THÊM THÀNH VIÊN ---
    const addMemberForm = document.getElementById('add-member-form');
    addMemberForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const memberData = {
            name: addMemberForm.querySelector('#memberName').value,
            accountNumber: addMemberForm.querySelector('#memberAccount').value,
            note: addMemberForm.querySelector('#memberNote').value,
        };
        try {
            await api.addMember(groupId, memberData);
            alert('Thêm thành viên thành công!');
            modals.addMember.style.display = 'none';
            addMemberForm.reset();
            refreshData(groupId);
        } catch (error) {
            alert(error.message);
        }
    });
    
    // --- FORM THÊM KHOẢN CHI (PHẦN MỚI) ---
    const addExpenseForm = document.getElementById('add-expense-form');
    addExpenseForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const expenseData = {
            description: document.getElementById('expenseDescription').value,
            amount: parseFloat(document.getElementById('expenseAmount').value),
            paidBy: document.getElementById('expensePayer').value,
            note: document.getElementById('expenseNote').value,
            participants: Array.from(document.querySelectorAll('#expenseParticipants input:checked')).map(cb => cb.value)
        };

        if (expenseData.participants.length === 0) {
            return alert('Bạn phải chọn ít nhất một người tham gia khoản chi.');
        }

        try {
            await api.addExpense(groupId, expenseData);
            alert('Thêm khoản chi thành công!');
            modals.addExpense.style.display = 'none';
            addExpenseForm.reset();
            refreshData(groupId);
        } catch (error) {
            alert(error.message);
        }
    });

// ===== XỬ LÝ SỬA & XÓA THÀNH VIÊN =====
    const membersTableBody = document.querySelector('#members-table tbody');
    const editMemberModal = document.getElementById('edit-member-modal');
    const editMemberForm = document.getElementById('edit-member-form');
    const deleteMemberBtnModal = document.getElementById('delete-member-btn-modal');

    // Mở và điền dữ liệu vào modal khi bấm nút "Sửa"
    membersTableBody.addEventListener('click', (event) => {
        if (event.target.classList.contains('edit-member-btn')) {
            const memberId = event.target.getAttribute('data-memberid');
            const memberData = currentGroupData.members.find(m => m._id === memberId);
            if (memberData) {
                // Gọi hàm từ ui.js để điền thông tin
                ui.populateEditMemberModal(editMemberForm, memberData);
                // Hiển thị modal
                editMemberModal.style.display = 'block';
            }
        }
    });

    // Xử lý khi bấm "Lưu thay đổi"
    editMemberForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const memberId = editMemberForm.querySelector('#editMemberId').value;
        const updatedData = {
            name: editMemberForm.querySelector('#editMemberName').value,
            accountNumber: editMemberForm.querySelector('#editMemberAccount').value,
            note: editMemberForm.querySelector('#editMemberNote').value,
        };
        try {
            await api.updateMember(groupId, memberId, updatedData);
            alert('Cập nhật thành viên thành công!');
            editMemberModal.style.display = 'none';
            refreshData(groupId);
        } catch (error) {
            alert(error.message);
        }
    });

    // Xử lý khi bấm "Xóa"
    deleteMemberBtnModal.addEventListener('click', async () => {
        const memberId = editMemberForm.querySelector('#editMemberId').value;
        const memberName = editMemberForm.querySelector('#editMemberName').value;
        if (confirm(`Bạn có chắc muốn xóa thành viên "${memberName}" không?`)) {
            try {
                await api.deleteMember(groupId, memberId);
                alert('Đã xóa thành viên thành công.');
                editMemberModal.style.display = 'none';
                refreshData(groupId);
            } catch (error) {
                alert(error.message);
            }
        }
    });

    // Trong file js/group/group_main.js, bên trong hàm setupEventListeners

    // --- XỬ LÝ SỬA & XÓA KHOẢN CHI ---
    const expensesTableBody = document.querySelector('#expenses-table tbody');
    const editExpenseModal = document.getElementById('edit-expense-modal');
    const editExpenseForm = document.getElementById('edit-expense-form');
    const deleteExpenseBtnModal = document.getElementById('delete-expense-btn-modal');

    // Mở modal khi bấm "Sửa"
    expensesTableBody.addEventListener('click', (event) => {
        if (event.target.classList.contains('edit-expense-btn')) {
            const expenseId = event.target.getAttribute('data-expenseid');
            const expenseData = currentGroupData.expenses.find(e => e._id === expenseId);
            if (expenseData) {
                ui.populateEditExpenseModal(editExpenseForm, currentGroupData.members, expenseData);
                modals.editExpense.style.display = 'block';
            }
        }
    });

    // Xử lý khi bấm "Lưu thay đổi"
    editExpenseForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const expenseId = editExpenseForm.querySelector('#editExpenseId').value;
        const updatedData = {
            description: editExpenseForm.querySelector('#editExpenseDescription').value,
            amount: parseFloat(editExpenseForm.querySelector('#editExpenseAmount').value),
            paidBy: editExpenseForm.querySelector('#editExpensePayer').value,
            note: editExpenseForm.querySelector('#editExpenseNote').value,
            participants: Array.from(editExpenseForm.querySelectorAll('#editExpenseParticipants input:checked')).map(cb => cb.value)
        };
        try {
            await api.updateExpense(groupId, expenseId, updatedData);
            alert('Cập nhật khoản chi thành công!');
            modals.editExpense.style.display = 'none';
            refreshData(groupId);
        } catch (error) {
            alert(error.message);
        }
    });

    // Xử lý khi bấm "Xóa khoản chi" trong modal
    deleteExpenseBtnModal.addEventListener('click', async () => {
        const expenseId = editExpenseForm.querySelector('#editExpenseId').value;
        if (confirm('Bạn có chắc chắn muốn xóa khoản chi này không?')) {
            try {
                await api.deleteExpense(groupId, expenseId);
                alert('Đã xóa khoản chi thành công.');
                modals.editExpense.style.display = 'none';
                refreshData(groupId);
            } catch (error) {
                alert(error.message);
            }
        }
    });
    
    // XỬ LÝ BẢNG TỔNG KẾT

    const settlementTableBody = document.querySelector('#settlement-table tbody');
    settlementTableBody.addEventListener('change', (event) => {
        if (event.target.classList.contains('settlement-checkbox')) {
            const checkbox = event.target;
            const transactionData = {
                from: checkbox.getAttribute('data-from'),
                to: checkbox.getAttribute('data-to'),
                amount: parseFloat(checkbox.getAttribute('data-amount'))
            };
            
            // Gọi API để lưu trạng thái
            api.toggleSettlement(groupId, transactionData, checkbox.checked)
                .then(response => {
                    console.log(response.message); // In ra "Cập nhật thành công!"
                })
                .catch(err => {
                    alert(err.message);
                    checkbox.checked = !checkbox.checked; // Trả lại trạng thái cũ nếu có lỗi
                });
        }
    });
}