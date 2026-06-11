async function loadCart() {
    const res = await fetch('/api/cart');
    const { cart } = await res.json();
    const container = document.getElementById('cartContent');
    if (cart.length === 0) {
        container.innerHTML = '<div class="alert alert-info">Корзина пуста</div>';
        return;
    }
    let total = 0;
    let html = `<div class="table-responsive"><table class="table table-bg-white rounded">
        <thead><tr><th>Изображение</th><th>Тип</th><th>Цена</th><th></th></tr></thead>
        <tbody>`;
    cart.forEach((item, idx) => {
        total += item.price;
        html += `<tr>
            <td><img src="${item.imageUrl}" width="60" class="rounded"></td>
            <td>${item.type === 'tshirt' ? 'Футболка' : 'Худи'}</td>
            <td>${item.price} ₽</td>
            <td><button class="btn btn-sm btn-danger" data-index="${idx}">Удалить</button></td>
        </tr>`;
    });
    html += `</tbody><tfoot><tr><td colspan="2"><strong>Итого</strong></td><td><strong>${total} ₽</strong></td><td></td></tr></tfoot></table></div>
    <a href="/orders/checkout" class="btn btn-custom-orange">Оформить заказ</a>`;
    container.innerHTML = html;
    document.querySelectorAll('[data-index]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const idx = btn.getAttribute('data-index');
            await fetch(`/api/cart/remove/${idx}`, { method: 'DELETE' });
            loadCart();
        });
    });
}
loadCart();