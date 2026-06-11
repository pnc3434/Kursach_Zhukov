const designId = window.location.pathname.split('/').pop();
let designData = null;
let selectedSize = 'M';

async function loadDesign() {
    const res = await fetch(`/api/designs/${designId}`);
    designData = await res.json();
    document.getElementById('designInfo').innerHTML = `
        <h2>${designData.title}</h2>
        <p class="text-muted">Артикул: ${designData.article} | Категория: ${designData.category}</p>
        <p>Автор: <strong>${designData.author.username}</strong></p>
        <p>${designData.description}</p>
        <p><span class="badge bg-secondary">Заказов: ${designData.ordersCount}</span></p>
        <hr>
        <div class="size-selector" id="sizeSelector"></div>
        <div><span class="size-chart-link" data-bs-toggle="modal" data-bs-target="#sizeModal">Размерная сетка</span></div>
        <hr>
        <h3 class="text-orange">${designData.price} руб</h3>
        <div class="d-grid gap-2 mt-3">
            <button id="addToCartBtn" class="btn btn-custom-orange">Добавить в корзину</button>
        </div>
    `;
    const sizes = ['XS', 'S', 'M', 'L', 'XL'];
    const container = document.getElementById('sizeSelector');
    sizes.forEach(s => {
        const btn = document.createElement('div');
        btn.className = `size-btn ${s === selectedSize ? 'active' : ''}`;
        btn.textContent = s;
        btn.onclick = () => {
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedSize = s;
        };
        container.appendChild(btn);
    });

    init3DViewerForDesign(`/models/${designData.type === 'tshirt' ? 'tshirt.gltf' : 'hoodie.gltf'}`, designData.imageUrl, 'threeCanvas');

    document.getElementById('addToCartBtn').onclick = async () => {
        await fetch('/api/cart/add-design', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ designId: designId })
        });
        alert(`Добавлено в корзину (размер ${selectedSize})`);
    };
}

function init3DViewerForDesign(modelPath, printUrl, canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width/height, 0.1, 1000);
    camera.position.set(0, 1.2, 2.5);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: false });
    renderer.setSize(width, height);
    renderer.setClearColor(0xf0f0f0, 1);
    const ambient = new THREE.AmbientLight(0xffffff);
    scene.add(ambient);
    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(1, 2, 1);
    scene.add(mainLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
    fillLight.position.set(-1, 1, -1);
    scene.add(fillLight);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    const textureLoader = new THREE.TextureLoader();
    const printTexture = textureLoader.load(printUrl);
    const loader = new THREE.GLTFLoader();
    loader.load(modelPath, (gltf) => {
        const model = gltf.scene;
        scene.add(model);
        model.position.y += 0.25;
        model.scale.set(1.1, 1.1, 1.1);
        model.traverse(child => {
            if (child.isMesh && child.material) {
                child.material.map = printTexture;
                child.material.needsUpdate = true;
            }
        });
    }, undefined, (error) => console.error('Ошибка загрузки модели:', error));
    function animate() {
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
}

loadDesign();