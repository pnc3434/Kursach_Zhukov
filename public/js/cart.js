async function updateCartCount() {
    try {
        const res = await fetch('/api/cart');
        const data = await res.json();
        const count = data.cart.length;
        const badge = document.querySelector('.cart-count');
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'inline-block' : 'none';
        }
    } catch(e) { console.error(e); }
}
document.addEventListener('DOMContentLoaded', updateCartCount);