
const API_BASE_URL = 'http://localhost:3000/api';

// Hàm xử lý phản hồi chung, trả về dữ liệu JSON
async function handleResponse(response) {
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Có lỗi xảy ra.');
    }
    return data;
}

// Lấy dữ liệu chi tiết của nhóm và dữ liệu tổng kết
export async function getGroupData(groupId) {
    const groupPromise = fetch(`${API_BASE_URL}/groups/${groupId}`).then(handleResponse);
    const settlementPromise = fetch(`${API_BASE_URL}/groups/${groupId}/settle`).then(handleResponse);
    
    // Chờ cả hai yêu cầu hoàn tất
    const [groupData, settlementData] = await Promise.all([groupPromise, settlementPromise]);
    return { groupData, settlementData };
}

// Thêm thành viên
export function addMember(groupId, memberData) {
    return fetch(`${API_BASE_URL}/groups/${groupId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberData),
    }).then(handleResponse);
}

// Cập nhật thành viên
export function updateMember(groupId, memberId, memberData) {
    return fetch(`${API_BASE_URL}/groups/${groupId}/members/${memberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberData)
    }).then(handleResponse);
}

// Xóa thành viên
export function deleteMember(groupId, memberId) {
     return fetch(`${API_BASE_URL}/groups/${groupId}/members/${memberId}`, {
        method: 'DELETE',
    }).then(handleResponse);
}

// Thêm khoản chi
export function addExpense(groupId, expenseData) {
    return fetch(`${API_BASE_URL}/groups/${groupId}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseData),
    }).then(handleResponse);
}

// Cập nhật khoản chi
export function updateExpense(groupId, expenseId, expenseData) {
    return fetch(`${API_BASE_URL}/groups/${groupId}/expenses/${expenseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseData)
    }).then(handleResponse);
}

// Xóa khoản chi
export function deleteExpense(groupId, expenseId) {
    return fetch(`${API_BASE_URL}/groups/${groupId}/expenses/${expenseId}`, {
        method: 'DELETE',
    }).then(handleResponse);
}

// Tick vào ô tổng kết
export function toggleSettlement(groupId, transactionData, isChecked) {
    const ownerToken = localStorage.getItem(`group_owner_${groupId}`);
    return fetch(`${API_BASE_URL}/groups/${groupId}/settle/toggle`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-owner-token': ownerToken
        },
        body: JSON.stringify({
            transaction: transactionData,
            isChecked: isChecked
        })
    }).then(handleResponse);
}