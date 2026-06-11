async function loadCategories() {
    const res = await fetch('/api/admin/categories');
    const categories = await res.json();
    const select = document.getElementById('categoryFilter');
    select.innerHTML = categories.map(c => `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`).join('');
}

async function searchDesigns() {
    const q = document.getElementById('searchQuery').value;
    const category = document.getElementById('categoryFilter').value;
    const res = await fetch(`/api/admin/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`);
    const designs = await res.json();
    const container = document.getElementById('searchResults');
    if (!designs.length) {
        container.innerHTML = '<div class="col-12 text-center">Ничего не найдено</div>';
        return;
    }
    container.innerHTML = designs.map(d => `
        <div class="col-md-4 mb-3">
            <div class="card glass-card">
                <img src="${d.imageUrl}" class="card-img-top" style="height:200px; object-fit:cover;">
                <div class="card-body">
                    <p><strong>Название:</strong> ${d.title}</p>
                    <p><strong>Артикул:</strong> ${d.article}</p>
                    <p><strong>Категория:</strong> ${d.category}</p>
                    <p><strong>Автор:</strong> ${d.author.username}</p>
                    <p><strong>Тип:</strong> ${d.type === 'tshirt' ? 'Футболка' : 'Худи'}</p>
                    <p><strong>Статус:</strong> ${d.status}</p>
                    <button class="btn btn-sm btn-danger delete-design w-100" data-id="${d._id}">Удалить дизайн</button>
                </div>
            </div>
        </div>
    `).join('');
    document.querySelectorAll('.delete-design').forEach(btn => {
        btn.onclick = async () => {
            if (confirm('Удалить этот дизайн навсегда?')) {
                const id = btn.dataset.id;
                await fetch(`/api/admin/designs/${id}`, { method: 'DELETE' });
                searchDesigns();
            }
        };
    });
}

document.getElementById('searchBtn').addEventListener('click', searchDesigns);
document.getElementById('searchQuery').addEventListener('keyup', (e) => { if (e.key === 'Enter') searchDesigns(); });
loadCategories();
searchDesigns();