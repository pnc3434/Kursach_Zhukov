async function loadWithdrawals() {
    const res = await fetch('/api/admin/withdrawals');
    if (res.status === 403) {
        document.getElementById('withdrawalsContent').innerHTML = '<div class="alert alert-danger">Доступ запрещён</div>';
        return;
    }
    const withdrawals = await res.json();
    const container = document.getElementById('withdrawalsContent');
    if (withdrawals.length === 0) {
        container.innerHTML = '<p>Нет активных заявок.</p>';
        return;
    }
    container.innerHTML = `<ul class="list-group">
        ${withdrawals.map(w => `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <span>${w.user.username} – ${w.amount} ₽</span>
                <button class="btn btn-sm btn-primary complete" data-id="${w._id}">Выполнено</button>
            </li>
        `).join('')}
    </ul>`;
    document.querySelectorAll('.complete').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.getAttribute('data-id');
            await fetch(`/api/admin/withdrawals/${id}/complete`, { method: 'POST' });
            loadWithdrawals();
        };
    });
}
loadWithdrawals();