async function loadCheckout() {
    const res = await fetch('/api/cart');
    const { cart } = await res.json();
    if (cart.length === 0) {
        window.location.href = '/cart';
        return;
    }
    let total = 0;
    let itemsHtml = '';
    cart.forEach(item => {
        total += item.price;
        itemsHtml += `<li class="list-group-item d-flex justify-content-between">
            <span>${item.type === 'tshirt' ? 'Футболка' : 'Худи'}</span>
            <span>${item.price} ₽</span>
        </li>`;
    });
    document.getElementById('checkoutContent').innerHTML = `
        <h4>Ваш заказ</h4>
        <ul class="list-group mb-3">
            ${itemsHtml}
            <li class="list-group-item d-flex justify-content-between fw-bold">
                <span>Итого</span>
                <span>${total} ₽</span>
            </li>
        </ul>
        <button id="confirmOrder" class="btn btn-success w-100">Подтвердить заказ</button>
        <div id="orderMsg" class="mt-3"></div>
    `;
    document.getElementById('confirmOrder').addEventListener('click', async () => {
        const res = await fetch('/api/orders/create', { method: 'POST' });
        if (res.ok) {
            document.getElementById('orderMsg').innerHTML = '<div class="alert alert-success">Заказ оформлен! Спасибо.</div>';
            setTimeout(() => { window.location.href = '/cabinet'; }, 1500);
        } else {
            const err = await res.json();
            document.getElementById('orderMsg').innerHTML = `<div class="alert alert-danger">${err.error}</div>`;
        }
    });
}
loadCheckout();