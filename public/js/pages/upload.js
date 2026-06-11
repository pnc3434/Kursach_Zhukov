let currentType = 'tshirt';

document.addEventListener('DOMContentLoaded', () => {
    const modelPath = `/models/${currentType === 'tshirt' ? 'tshirt.gltf' : 'hoodie.gltf'}`;
    init3DViewer(modelPath, 'threeCanvas');
});

document.getElementById('typeSelect').addEventListener('change', (e) => {
    currentType = e.target.value;
    const canvas = document.getElementById('threeCanvas');
    const parent = canvas.parentElement;
    const newCanvas = document.createElement('canvas');
    newCanvas.id = 'threeCanvas';
    newCanvas.style.width = '100%';
    newCanvas.style.height = '400px';
    parent.replaceChild(newCanvas, canvas);
    const modelPath = `/models/${currentType === 'tshirt' ? 'tshirt.gltf' : 'hoodie.gltf'}`;
    init3DViewer(modelPath, 'threeCanvas');
});

const printFileInput = document.getElementById('printFile');
const controlsPanel = document.getElementById('controls-panel');
const posXSlider = document.getElementById('posX');
const posYSlider = document.getElementById('posY');
const scaleSlider = document.getElementById('printScale');
const rotateSlider = document.getElementById('printRotate');
const posXValue = document.getElementById('posXValue');
const posYValue = document.getElementById('posYValue');
const scaleValue = document.getElementById('scaleValue');
const rotateValue = document.getElementById('rotateValue');

printFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                setPrintImage(img);
                controlsPanel.style.display = 'block';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        controlsPanel.style.display = 'none';
    }
});

posXSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    posXValue.innerText = val.toFixed(2);
    updatePrintPosition(val, parseFloat(posYSlider.value));
});

posYSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    posYValue.innerText = val.toFixed(2);
    updatePrintPosition(parseFloat(posXSlider.value), val);
});

scaleSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    scaleValue.innerText = val.toFixed(2);
    updatePrintScale(val);
});

rotateSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    rotateValue.innerText = val + '°';
    updatePrintRotation(val);
});

document.getElementById('resetPosition').addEventListener('click', () => {
    posXSlider.value = 0.5;
    posYSlider.value = 0.5;
    posXValue.innerText = '0.50';
    posYValue.innerText = '0.50';
    updatePrintPosition(0.5, 0.5);
});

document.getElementById('resetScale').addEventListener('click', () => {
    scaleSlider.value = 0.25;
    scaleValue.innerText = '0.25';
    updatePrintScale(0.25);
});

document.getElementById('resetRotate').addEventListener('click', () => {
    rotateSlider.value = 0;
    rotateValue.innerText = '0°';
    updatePrintRotation(0);
});

document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = printFileInput.files[0];
    if (!file) {
        document.getElementById('uploadMsg').innerHTML = '<div class="alert alert-danger">Сначала выберите принт</div>';
        return;
    }
    const type = document.getElementById('typeSelect').value;
    const title = document.getElementById('title').value;
    const category = document.getElementById('category').value;
    if (!title || !category) {
        document.getElementById('uploadMsg').innerHTML = '<div class="alert alert-danger">Укажите название и категорию</div>';
        return;
    }
    const formData = new FormData();
    formData.append('type', type);
    formData.append('print', file);
    formData.append('title', title);
    formData.append('category', category);

    const res = await fetch('/api/designs', { method: 'POST', body: formData });
    if (res.ok) {
        document.getElementById('uploadMsg').innerHTML = '<div class="alert alert-success">Дизайн отправлен на модерацию</div>';
        printFileInput.value = '';
        document.getElementById('title').value = '';
        controlsPanel.style.display = 'none';
    } else {
        const err = await res.json();
        document.getElementById('uploadMsg').innerHTML = `<div class="alert alert-danger">${err.error}</div>`;
    }
});