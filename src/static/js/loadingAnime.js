// =====================
// 🔧 波浪參數（可調）
// =====================
const AMPLITUDE = 25;
const WAVELENGTH = 150;
const SPEED = 2;
const PHASE_SHIFT = Math.PI / 2;
const WATER_SPEED = 0.4;

// =====================
// DOM 元件
// =====================
const wave1 = document.getElementById("wave1");
const wave2 = document.getElementById("wave2");
const water = document.getElementById("water");
const loaderBox = document.getElementById("loaderBox");
const percentText = document.getElementById("percentText");
const content = document.getElementById("content");

let progress = 0;   // ← ✔ 現在由真實載入進度控制
let t = 0;

// ================================
// ⭐ 真實頁面載入進度監控機制
// ================================
let totalResources = 0;
let loadedResources = 0;

// 監控全部資源
const perfObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
        totalResources++;
    }
});
perfObserver.observe({ type: "resource", buffered: true });

// DOM Ready
document.addEventListener("readystatechange", () => {
    updateProgress();
});

// window load → 所有圖片等資源完成
window.addEventListener("load", () => {
    const entries = performance.getEntriesByType("resource");
    totalResources = entries.length;
    updateProgress(true);
});

// 更新進度
function updateProgress(forceFinish = false) {
    const entries = performance.getEntriesByType("resource");
    loadedResources = entries.filter(r => r.responseEnd > 0).length;

    let p = totalResources ? (loadedResources / totalResources) * 100 : 0;

    if (forceFinish) p = 100;

    progress = Math.max(progress, p); // ↑ 只往上不往下
}


// =====================
// 動態 SIN 波 path
// =====================
function generateWavePath(offsetX, amp, phase) {
    const width = 300;
    const height = 500;
    const waterLevel = height - (height * (progress / 100));
    let path = `M 0 ${waterLevel}`;

    const step = 4;
    const totalWidth = width * 2;

    for (let x = 0; x <= totalWidth; x += step) {
        const y = waterLevel + Math.sin((x + offsetX) / WAVELENGTH + phase) * amp;
        path += ` L ${x} ${y}`;
    }

    path += ` L ${totalWidth} ${height} L 0 ${height} Z`;
    return path;
}


// =====================
// 主動畫
// =====================
function animate() {
    t += 0.016;

    percentText.textContent = Math.floor(progress) + "%";

    // 更新水位
    const fullHeight = 500;
    const h = fullHeight * (progress / 100);
    water.setAttribute("height", h);
    water.setAttribute("y", fullHeight - h);

    // 波浪流動
    const offsetX = t * SPEED * 60;
    wave1.setAttribute("d", generateWavePath(offsetX, AMPLITUDE, 0));
    wave2.setAttribute("d", generateWavePath(offsetX * 1.2, AMPLITUDE * 0.9, PHASE_SHIFT));

    // ✔ 完成後淡出 loader
    if (progress >= 100 && !window.fadeTriggered) {
        window.fadeTriggered = true;
        loaderBox.classList.add("fade-out");

        setTimeout(() => {
            loaderBox.remove();
            content.style.display = "block";
            document.body.classList.add("loaded");
        }, 1200);
    }

    requestAnimationFrame(animate);
}

animate();
