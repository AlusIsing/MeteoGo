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

let progress = 0;
let t = 0;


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
    progress += WATER_SPEED;
    if (progress > 100) progress = 100;

    percentText.textContent = Math.floor(progress) + "%";

    // 更新水位
    const fullHeight = 500;
    const h = fullHeight * (progress / 100);
    water.setAttribute("height", h);
    water.setAttribute("y", fullHeight - h);

    // 波浪左右流動
    const offsetX = t * SPEED * 60;
    wave1.setAttribute("d", generateWavePath(offsetX, AMPLITUDE, 0));
    wave2.setAttribute("d", generateWavePath(offsetX * 1.2, AMPLITUDE * 0.9, PHASE_SHIFT));

    // ✔ 達 100% → 整個 Loader 淡出並移除
    if (progress >= 100 && !window.fadeTriggered) {
        window.fadeTriggered = true;

        loaderBox.classList.add("fade-out");

        setTimeout(() => {
            loaderBox.remove();           // 從 DOM 移除
            content.style.display = "block";
            document.body.classList.add("loaded");
        }, 1200);
    }

    requestAnimationFrame(animate);
}

animate();
