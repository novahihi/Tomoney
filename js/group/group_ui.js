
// Hàm "vẽ" toàn bộ chi tiết nhóm
export function displayGroupDetails(group, settlement) {
    document.getElementById('group-name-sidebar').textContent = group.name;
    renderMembersTable(group.members, group.expenses); // Truyền thêm expenses
    renderExpensesTable(group.members, group.expenses);
    renderSettlementTable(group, settlement);
    populateExpenseForms(group.members);
}


// Hàm vẽ bảng thành viên (đã tính totalSpent)
function renderMembersTable(members, expenses) {
    const membersTableBody = document.querySelector('#members-table tbody');
    let rowsHtml = '';
    members.forEach((member, index) => {
        // Tính tổng tiền đã chi cho thành viên này
        const totalSpent = expenses
            .filter(exp => exp.paidBy.toString() === member._id.toString())
            .reduce((sum, exp) => sum + exp.amount, 0);

        rowsHtml += `
            <tr>
                <td>${index + 1}</td>
                <td>${member.name}</td>
                <td>${member.accountNumber || ''}</td>
                <td>${totalSpent.toLocaleString('vi-VN')} đ</td>
                <td>
                    ${member.note || ''}
                    <button class="edit-member-btn" data-memberid="${member._id}">Sửa</button>
                </td>
            </tr>
        `;
    });
    membersTableBody.innerHTML = rowsHtml;
}


// Hàm vẽ bảng chi tiêu (đã bỏ nút Xóa)
function renderExpensesTable(members, expenses) {
    const expensesTableBody = document.querySelector('#expenses-table tbody');
    let expensesRowsHtml = '';
    expenses.forEach((expense, index) => {
        const payer = members.find(m => m._id.toString() === expense.paidBy.toString());
        const share = expense.participants.length > 0 ? expense.amount / expense.participants.length : 0;
        expensesRowsHtml += `
            <tr>
                <td>${index + 1}</td>
                <td>${expense.description}</td>
                <td>${expense.amount.toLocaleString('vi-VN')} đ</td>
                <td>${payer ? payer.name : 'N/A'}</td>
                <td>${expense.participants.length} người</td>
                <td>${Math.round(share).toLocaleString('vi-VN')} đ</td>
                <td>${expense.note || ''}</td>
                <td>
                    <button class="edit-expense-btn" data-expenseid="${expense._id}">Sửa</button>
                </td>
            </tr>
        `;
    });
    expensesTableBody.innerHTML = expensesRowsHtml;
}


// Hàm vẽ bảng tổng kết
function renderSettlementTable(group, settlement) {
    document.getElementById('total-trip-amount').textContent = (settlement.totalTripAmount || 0).toLocaleString('vi-VN') + ' đ';
    const settlementTableBody = document.querySelector('#settlement-table tbody');
    const isOwner = !!localStorage.getItem(`group_owner_${group._id}`);
    const disabledAttribute = isOwner ? '' : 'disabled';
    let settlementRowsHtml = '';
    settlement.transactions.forEach((trans, index) => {
        const isSettled = settlement.settledTransactions.some(
            st => st.from === trans.from && st.to === trans.to && st.amount === trans.amount
        );
        settlementRowsHtml += `
            <tr>
                <td>${index + 1}</td>
                <td>${trans.from}</td>
                <td>${trans.to}</td>
                <td>${Math.round(trans.amount).toLocaleString('vi-VN')} đ</td>
                <td><input type="checkbox" class="settlement-checkbox" data-from="${trans.from}" data-to="${trans.to}" data-amount="${trans.amount}" ${disabledAttribute} ${isSettled ? 'checked' : ''}></td>
            </tr>
        `;
    });
    settlementTableBody.innerHTML = settlementRowsHtml;
}


// Hàm điền dữ liệu thành viên vào các form (đã tối ưu)
function populateExpenseForms(members) {
    const formsToPopulate = [
        { payerId: 'expensePayer', participantsId: 'expenseParticipants' },
        { payerId: 'editExpensePayer', participantsId: 'editExpenseParticipants' }
    ];

    formsToPopulate.forEach(({ payerId, participantsId }) => {
        const payerSelect = document.getElementById(payerId);
        const participantsDiv = document.getElementById(participantsId);
        if (!payerSelect || !participantsDiv) return;

        let optionsHtml = '<option value="">-- Chọn người trả --</option>';
        let checkboxesHtml = '';

        members.forEach(member => {
            optionsHtml += `<option value="${member._id}">${member.name}</option>`;
            checkboxesHtml += `
                <div>
                    <input type="checkbox" id="member-${participantsId}-${member._id}" name="participants" value="${member._id}">
                    <label for="member-${participantsId}-${member._id}">${member.name}</label>
                </div>
            `;
        });

        payerSelect.innerHTML = optionsHtml;
        participantsDiv.innerHTML = checkboxesHtml;
    });
}


// Hàm điền dữ liệu vào modal sửa thành viên
export function populateEditMemberModal(form, memberData) {
    form.querySelector('#editMemberId').value = memberData._id;
    form.querySelector('#editMemberName').value = memberData.name;
    form.querySelector('#editMemberAccount').value = memberData.accountNumber || '';
    form.querySelector('#editMemberNote').value = memberData.note || '';
}


// Hàm điền dữ liệu vào modal sửa khoản chi
export function populateEditExpenseModal(form, members, expenseData) {
    form.querySelector('#editExpenseId').value = expenseData._id;
    form.querySelector('#editExpenseDescription').value = expenseData.description;
    form.querySelector('#editExpenseAmount').value = expenseData.amount;
    form.querySelector('#editExpenseNote').value = expenseData.note || '';

    // Cập nhật lại danh sách thành viên trong form
    populateExpenseForms(members);

    // Chọn đúng người trả và người tham gia
    form.querySelector('#editExpensePayer').value = expenseData.paidBy;
    expenseData.participants.forEach(participantId => {
        const checkbox = form.querySelector(`#editExpenseParticipants input[value="${participantId}"]`);
        if (checkbox) checkbox.checked = true;
    });
}