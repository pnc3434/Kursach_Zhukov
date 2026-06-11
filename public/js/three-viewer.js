let scene, camera, renderer, controls;
let currentModel = null;
let canvasTexture = null;
let offscreenCanvas = null;
let ctx = null;
let printImage = null;

let printX = 0.5;
let printY = 0.5;
let printScale = 0.25;
let printRotation = 0;

window.currentModel = null;

function init3DViewer(modelPath, canvasId) {
    const canvasElem = document.getElementById(canvasId);
    if (!canvasElem) return;
    
    const width = canvasElem.clientWidth;
    const height = canvasElem.clientHeight;
    
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, width/height, 0.1, 1000);
    camera.position.set(0, 1.2, 2.5);
    
    renderer = new THREE.WebGLRenderer({ canvas: canvasElem, alpha: false });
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
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    
    offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = 1024;
    offscreenCanvas.height = 1024;
    ctx = offscreenCanvas.getContext('2d');
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
    canvasTexture = new THREE.CanvasTexture(offscreenCanvas);
    
    const loader = new THREE.GLTFLoader();
    let loaded = false;
    
    const loadModel = (path) => {
        loader.load(path, (gltf) => {
            if (loaded) return;
            loaded = true;
            currentModel = gltf.scene;
            window.currentModel = currentModel;
            scene.add(currentModel);
            // Опускаем модель: было +0.05, теперь -0.15 (значительно ниже)
            currentModel.position.y += -1.3;
            currentModel.scale.set(1.1, 1.1, 1.1);
            
            currentModel.traverse(child => {
                if (child.isMesh && child.material) {
                    child.material.map = null;
                    child.material.needsUpdate = true;
                }
            });
            
            currentModel.traverse(child => {
                if (child.isMesh && child.material) {
                    child.material.map = canvasTexture;
                    child.material.needsUpdate = true;
                }
            });
            
            if (printImage) redrawCanvas();
        }, undefined, (error) => {
            console.error('Ошибка загрузки модели:', path, error);
            if (path.includes('hoodie') && !loaded) {
                console.log('Худи не загрузилась, пробуем футболку');
                loadModel('/models/tshirt.gltf');
            }
        });
    };
    
    loadModel(modelPath);
    
    function animate() {
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
}

function redrawCanvas() {
    if (!ctx || !offscreenCanvas) return;
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 2;
    for (let i = 0; i < 15; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 120, 0);
        ctx.lineTo(i * 120, offscreenCanvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * 120);
        ctx.lineTo(offscreenCanvas.width, i * 120);
        ctx.stroke();
    }
    if (printImage) {
        const size = printScale * offscreenCanvas.width;
        const x = printX * offscreenCanvas.width - size / 2;
        const y = printY * offscreenCanvas.height - size / 2;
        ctx.save();
        ctx.translate(printX * offscreenCanvas.width, printY * offscreenCanvas.height);
        ctx.rotate(printRotation * Math.PI / 180);
        ctx.drawImage(printImage, -size/2, -size/2, size, size);
        ctx.restore();
    }
    canvasTexture.needsUpdate = true;
}

function setPrintImage(img) {
    printImage = img;
    printX = 0.5;
    printY = 0.5;
    printScale = 0.25;
    printRotation = 0;
    redrawCanvas();
    
    const posXSlider = document.getElementById('posX');
    const posYSlider = document.getElementById('posY');
    const scaleSlider = document.getElementById('printScale');
    const rotateSlider = document.getElementById('printRotate');
    if (posXSlider) posXSlider.value = 0.5;
    if (posYSlider) posYSlider.value = 0.5;
    if (scaleSlider) scaleSlider.value = 0.25;
    if (rotateSlider) rotateSlider.value = 0;
    if (document.getElementById('posXValue')) document.getElementById('posXValue').innerText = '0.50';
    if (document.getElementById('posYValue')) document.getElementById('posYValue').innerText = '0.50';
    if (document.getElementById('scaleValue')) document.getElementById('scaleValue').innerText = '0.25';
    if (document.getElementById('rotateValue')) document.getElementById('rotateValue').innerText = '0°';
}

function updatePrintPosition(x, y) {
    printX = Math.min(0.98, Math.max(0.02, x));
    printY = Math.min(0.98, Math.max(0.02, y));
    redrawCanvas();
}

function updatePrintScale(scale) {
    printScale = Math.min(1.5, Math.max(0.1, scale));
    redrawCanvas();
}

function updatePrintRotation(deg) {
    printRotation = deg;
    redrawCanvas();
}

function moveToBack() {
    if (currentModel) currentModel.rotation.y = Math.PI;
    updatePrintPosition(0.5, 0.5);
}

function moveToFront() {
    if (currentModel) currentModel.rotation.y = 0;
}