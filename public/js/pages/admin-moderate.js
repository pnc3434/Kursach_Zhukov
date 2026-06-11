async function loadModerate() {
    try {
        const res = await fetch('/api/admin/moderate');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const designs = await res.json();
        const container = document.getElementById('moderateContent');
        if (!designs.length) {
            container.innerHTML = '<p>Нет дизайнов на модерации.</p>';
            return;
        }
        container.innerHTML = `<div class="row">
            ${designs.map(d => `
                <div class="col-md-4 mb-3">
                    <div class="card glass-card">
                        <img src="${d.imageUrl}" class="card-img-top" style="height:200px; object-fit:cover;">
                        <div class="card-body">
                            <p><strong>Название:</strong> ${d.title}</p>
                            <p><strong>Категория:</strong> ${d.category}</p>
                            <p><strong>Автор:</strong> ${d.author.username}</p>
                            <p><strong>Тип:</strong> ${d.type === 'tshirt' ? 'Футболка' : 'Худи'}</p>
                            <p><strong>Цена:</strong> ${d.price} ₽</p>
                            <div class="btn-group w-100">
                                <button class="btn btn-sm btn-success approve" data-id="${d._id}">✅ Одобрить</button>
                                <button class="btn btn-sm btn-danger reject" data-id="${d._id}">❌ Отклонить</button>
                                <button class="btn btn-sm btn-outline-danger delete-design" data-id="${d._id}">🗑️ Удалить</button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>`;
        
        document.querySelectorAll('.approve').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.dataset.id;
                await fetch(`/api/admin/moderate/${id}/approve`, { method: 'POST' });
                loadModerate();
            };
        });
        document.querySelectorAll('.reject').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.dataset.id;
                await fetch(`/api/admin/moderate/${id}/reject`, { method: 'POST' });
                loadModerate();
            };
        });
        document.querySelectorAll('.delete-design').forEach(btn => {
            btn.onclick = async () => {
                if (confirm('Удалить дизайн навсегда?')) {
                    const id = btn.dataset.id;
                    await fetch(`/api/admin/designs/${id}`, { method: 'DELETE' });
                    loadModerate();
                }
            };
        });
    } catch (err) {
        console.error(err);
        document.getElementById('moderateContent').innerHTML = '<div class="alert alert-danger">Ошибка загрузки</div>';
    }
}
loadModerate();