async function loadCabinet() {
    const res = await fetch('/api/cabinet/data');
    if (res.status === 401) { window.location.href = '/auth/login'; return; }
    const { user, designs, orders, transactions } = await res.json();
    const container = document.getElementById('cabinetContent');
    container.innerHTML = `
        <div class="col-md-4">
            <div class="card p-3 mb-3 glass-card">
                <h4>Баланс</h4>
                <p class="display-6">${user.balance} ₽</p>
                <form id="withdrawForm">
                    <div class="input-group">
                        <input type="number" name="amount" class="form-control" placeholder="Сумма вывода" min="1" step="1" required>
                        <button class="btn btn-warning" type="submit">Вывести</button>
                    </div>
                </form>
                <div id="withdrawMsg" class="mt-2"></div>
            </div>
        </div>
        <div class="col-md-8">
            <div class="card p-3 mb-3 glass-card">
                <h4>Мои дизайны</h4>
                <ul class="list-group">
                    ${designs.map(d => `
                        <li class="list-group-item d-flex justify-content-between align-items-center">
                            <div><strong>${d.title}</strong> (${d.type}) — ${d.price} ₽, статус: ${d.status}</div>
                            ${d.status === 'pending' ? `<button class="btn btn-sm btn-danger cancel-design" data-id="${d._id}">Отменить отправку</button>` : ''}
                        </li>
                    `).join('')}
                </ul>
            </div>
            <div class="card p-3 glass-card">
                <h4>История заказов</h4>
                <ul class="list-group">${orders.map(o => `<li class="list-group-item">${o.type === 'tshirt' ? 'Футболка' : 'Худи'} – ${o.total} ₽ ${o.design ? `(дизайн: ${o.design.title})` : '(кастомный принт)'}</li>`).join('')}</ul>
            </div>
        </div>
    `;
    document.querySelectorAll('.cancel-design').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.getAttribute('data-id');
            if (confirm('Удалить дизайн? Он будет удалён без возможности восстановления.')) {
                const res = await fetch(`/api/designs/${id}`, { method: 'DELETE' });
                if (res.ok) loadCabinet();
                else alert('Ошибка удаления');
            }
        };
    });
    document.getElementById('withdrawForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const amount = e.target.amount.value;
        const res = await fetch('/api/cabinet/withdraw', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount }) });
        if (res.ok) { document.getElementById('withdrawMsg').innerHTML = '<div class="alert alert-success">Заявка отправлена</div>'; setTimeout(() => location.reload(), 1500); }
        else { const err = await res.json(); document.getElementById('withdrawMsg').innerHTML = `<div class="alert alert-danger">${err.error}</div>`; }
    });
}
loadCabinet();