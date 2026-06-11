async function loadNavbar() {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    const user = data.user;
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    let html = `<div class="container">
        <a class="navbar-brand" href="/">
            <img src="/images/logo.png" alt="Printomania" height="45">
            <span class="ms-2 fw-bold">Printomania</span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav ms-auto align-items-center">
                <li class="nav-item"><a href="/cart" class="btn btn-outline-light me-3">Корзина</a></li>`;
    if (user) {
        html += `<li class="nav-item"><a href="/cabinet" class="nav-link">Кабинет</a></li>
                 <li class="nav-item"><a href="/designs/upload" class="nav-link">Загрузить дизайн</a></li>
                 <li class="nav-item"><a href="#" id="logoutBtn" class="nav-link">Выйти</a></li>`;
    } else {
        html += `<li class="nav-item"><a href="/auth/login" class="nav-link">Вход</a></li>
                 <li class="nav-item"><a href="/auth/register" class="nav-link">Регистрация</a></li>`;
    }
    html += `</ul></div></div>`;
    navbar.innerHTML = html;
    if (user) {
        document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
            e.preventDefault();
            await fetch('/api/auth/logout', { method: 'POST' });
            window.location.href = '/';
        });
    }
}
loadNavbar();