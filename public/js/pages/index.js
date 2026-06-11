let allDesigns = [];

async function loadCategories() {
    const res = await fetch('/api/designs/categories');
    const categories = await res.json();
    const select = document.getElementById('categoryFilter');
    if (select) {
        select.innerHTML = categories.map(c => `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`).join('');
    }
}

async function loadDesigns() {
    const search = document.getElementById('searchInput')?.value || '';
    const category = document.getElementById('categoryFilter')?.value || 'все';
    const res = await fetch(`/api/designs?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`);
    allDesigns = await res.json();
    renderDesigns(allDesigns);
}

function renderDesigns(designs) {
    const container = document.getElementById('designsList');
    if (!container) return;
    if (!designs.length) {
        container.innerHTML = '<div class="col-12 text-center">Ничего не найдено</div>';
        return;
    }
    container.innerHTML = '';
    designs.forEach(design => {
        const col = document.createElement('div');
        col.className = 'col-md-4 col-lg-3';
        col.innerHTML = `
            <div class="card h-100 design-card glass-card">
                <div class="card-img-top canvas-container" style="height: 280px; position: relative;">
                    <canvas id="previewCanvas_${design._id}" style="width:100%; height:100%; background:#f8f9fa; border-radius: 0.5rem;"></canvas>
                </div>
                <div class="card-body text-center">
                    <h5 class="card-title">${design.title}</h5>
                    <p class="text-muted">${design.type === 'tshirt' ? 'Футболка' : 'Худи'} • Арт: ${design.article}</p>
                    <p class="fw-bold">${design.price} руб</p>
                    <a href="/design/${design._id}" class="btn btn-custom-orange w-100">3D просмотр</a>
                </div>
            </div>
        `;
        container.appendChild(col);
        initPreview3D(`previewCanvas_${design._id}`, design.type, design.imageUrl);
    });
}

function initPreview3D(canvasId, type, printUrl) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width/height, 0.1, 1000);
    camera.position.set(0, 0.8, 2.0);
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setSize(width, height);
    renderer.setClearColor(0xf8f9fa, 1);
    const textureLoader = new THREE.TextureLoader();
    const ambient = new THREE.AmbientLight(0xffffff);
    scene.add(ambient);
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(1, 2, 1);
    scene.add(light);
    const modelPath = `/models/${type === 'tshirt' ? 'tshirt.gltf' : 'hoodie.gltf'}`;
    const loader = new THREE.GLTFLoader();
    let model;
    loader.load(modelPath, (gltf) => {
        model = gltf.scene;
        scene.add(model);
        // Опускаем модель значительно ниже (было -0.1, теперь -0.35)
        model.position.y = -0.35;
        model.scale.set(1.1, 1.1, 1.1);
        const printTexture = textureLoader.load(printUrl);
        model.traverse(child => {
            if (child.isMesh && child.material) {
                child.material.map = printTexture;
                child.material.needsUpdate = true;
            }
        });
    });
    function animate() {
        if (model) model.rotation.y += 0.01;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
}

const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
if (searchBtn) searchBtn.addEventListener('click', loadDesigns);
if (searchInput) searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') loadDesigns(); });
loadCategories();
loadDesigns();