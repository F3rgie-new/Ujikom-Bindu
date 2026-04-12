// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import {
    onValue,
    getDatabase,
    ref,
    set
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyA6V2oq2w9nzsrT2gZSQRzuE6AcGzcaRSs",
    authDomain: "latihan12-k1.firebaseapp.com",
    databaseURL: "https://latihan12-k1-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "latihan12-k1",
    storageBucket: "latihan12-k1.firebasestorage.app",
    messagingSenderId: "510215679760",
    appId: "1:510215679760:web:9dbb519be7cd34fce57f95"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const jarakRef = ref(db, "Jarak/value");
const elementsJarak = document.getElementsByClassName("jarakValue");

// jarak
onValue(jarakRef, (snapshot) => {
    const data = snapshot.val();

    for (let i = 0; i < elementsJarak.length; i++) {
        elementsJarak[i].innerText = data;
    }
});



// Carousel

// ambil elemen
const container = document.getElementById('carousel');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');

// jarak geser tiap klik
const scrollAmount = 180;


// cek posisi scroll - aktif/nonaktifkan tombol
function updateButtons() {
    const maxScroll = container.scrollWidth - container.clientWidth;

    // mentok kiri - disable kiri
    btnLeft.classList.toggle('disabled', container.scrollLeft <= 0);

    // mentok kanan - disable kanan
    btnRight.classList.toggle('disabled', container.scrollLeft >= maxScroll - 1);
}


// klik kanan - geser ke kanan
btnRight.addEventListener('click', () => {
    if (!btnRight.classList.contains('disabled')) {
        container.scrollLeft += scrollAmount;
    }
});


// klik kiri - geser ke kiri
btnLeft.addEventListener('click', () => {
    if (!btnLeft.classList.contains('disabled')) {
        container.scrollLeft -= scrollAmount;
    }
});


// kalau discroll manual - update tombol
container.addEventListener('scroll', updateButtons);


// jalankan pertama kali
updateButtons();

// Lamp

const colors = [
    '#ff0000', '#00ff00', '#0000ff', '#ff00ff', '#00ffff',
    '#ffff00', '#ff8000', '#80ff00', '#00bfff', '#8000ff',
    '#ff1439', '#2979FF', '#00F5FF', '#39FF14', '#FF4040',
    '#B266FF', '#66FFFF', '#FF9966', '#66FFCC', '#FFF176',
];

const palette = document.getElementById('colorPalette');
const preview = document.getElementById('colorPreview');
let selectedColor = '#ff0000';

colors.forEach(c => {
    const btn = document.createElement('button');
    btn.style.cssText = `
    width: 40px; height: 20px; border: none;
    background-color: ${c}; cursor: pointer;
    transition: transform 0.1s, box-shadow 0.1s;
    outline: 2px solid transparent;
  `;
    btn.addEventListener('mouseenter', () => {
        btn.style.transform = 'scale(1.15)';
        btn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.25)';
    });
    btn.addEventListener('mouseleave', () => {
        if (selectedColor !== c) {
            btn.style.transform = 'scale(1)';
            btn.style.boxShadow = 'none';
        }
    });
    btn.addEventListener('click', () => {
        selectedColor = c;
        preview.style.backgroundColor = c;
        document.querySelectorAll('#colorPalette button').forEach(b => {
            b.style.outline = '2px solid transparent';
            b.style.transform = 'scale(1)';
        });
        btn.style.outline = '2px solid #1a1a1a';
        btn.style.transform = 'scale(1.15)';
    });
    palette.appendChild(btn);
});

document.getElementById('applyBtn').addEventListener('click', () => {
    // kirim ke firebase
    set(ref(db, 'Led/codeHex'), selectedColor)
        .then(() => {
            console.log('Berhasil kirim:', selectedColor);
        })
        .catch((error) => {
            console.error('Error:', error);
        });
    const toast = document.getElementById('applyToast');
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(60px)';
    }, 1800);
});

requestAnimationFrame(() => {
    setTimeout(() => {
        modal.style.transform = 'scale(1) translateY(0)';
        modal.style.opacity = '1';
    }, 80);
});

// servo

function sendServoToFirebase(angle) {
    set(ref(db, "Servo"), {
        angle: angle
    });
}

// 🔥 ANTI SPAM
let lastSentAngle = -1;


let currentDegree = 90;
let isDragging = false;
// ─── Elemen DOM ──────────────────────────────────────────────────────────
const canvas = document.getElementById('knobCanvas');
const ctx = canvas.getContext('2d');
const displayEl = document.querySelector('.input-degree');

// ─── Konfigurasi Knob ────────────────────────────────────────────────────
const cx = canvas.width / 2;
const cy = canvas.height;
const radius = 90;
const startAngle = Math.PI;
const endAngle = 2 * Math.PI;

// ─── Konversi
function degreeToAngle(deg) {
    return startAngle + (deg / 180) * Math.PI;
}

function positionToDegree(x, y) {
    const rect = canvas.getBoundingClientRect();
    const dx = (x - rect.left) - cx;
    const dy = (y - rect.top) - cy;
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += 2 * Math.PI;
    if (angle < startAngle) angle = startAngle;
    if (angle > endAngle) angle = endAngle;
    return Math.round(((angle - startAngle) / Math.PI) * 180);
}

// ─── DRAW
function drawKnob() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const thumbAngle = degreeToAngle(currentDegree);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, thumbAngle);
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 14;
    ctx.stroke();

    const tx = cx + radius * Math.cos(thumbAngle);
    const ty = cy + radius * Math.sin(thumbAngle);

    ctx.beginPath();
    ctx.arc(tx, ty, 13, 0, 2 * Math.PI);
    ctx.fillStyle = '#e5e7eb';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// ─── UPDATE DISPLAY + KIRIM FIREBASE
function updateDisplay() {
    displayEl.innerHTML = currentDegree + ' <span style="font-size:10px;color:#8b8b8b;">/ 180</span>';
    drawKnob();

    // 🔥 kirim ke firebase (ANTI SPAM)
    if (currentDegree !== lastSentAngle) {
        sendServoToFirebase(currentDegree);
        lastSentAngle = currentDegree;
    }
}

// ─── EVENT MOUSE
canvas.addEventListener('mousedown', () => { isDragging = true; });

window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    currentDegree = positionToDegree(e.clientX, e.clientY);
    updateDisplay();
});

window.addEventListener('mouseup', () => { isDragging = false; });

// ─── EVENT TOUCH
canvas.addEventListener('touchstart', (e) => {
    isDragging = true;
    e.preventDefault();
}, { passive: false });

window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const t = e.touches[0];
    currentDegree = positionToDegree(t.clientX, t.clientY);
    updateDisplay();
    e.preventDefault();
}, { passive: false });

window.addEventListener('touchend', () => { isDragging = false; });

// ─── EVENT KEYBOARD
window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') currentDegree = Math.min(180, currentDegree + 1);
    if (e.key === 'ArrowLeft') currentDegree = Math.max(0, currentDegree - 1);

    updateDisplay();
});

// ─── INIT
document.getElementById('servoModal')
    .addEventListener('shown.bs.modal', updateDisplay);

updateDisplay();

// dht11
const dhtRef = ref(db, "DHT");

onValue(dhtRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    document.getElementById("temp").innerText = data.temperature;
    document.getElementById("tempCard").innerText = data.temperature;
    document.getElementById("hum").innerText = data.humidity;
});

const copyBtn = document.getElementById("copyEmailBtn");
const emailText = document.getElementById("emailText");

copyBtn.addEventListener("click", async () => {
    const email = emailText.innerText;

    try {
        await navigator.clipboard.writeText(email);

        // feedback ke user
        const copyBtn = document.getElementById("copyEmailBtn");
        const emailText = document.getElementById("emailText");
        const toast = document.getElementById("copyToast");

        copyBtn.addEventListener("click", async () => {
            const email = emailText.innerText;

            try {
                await navigator.clipboard.writeText(email);

                showToast("Email copied!");

            } catch (err) {
                showToast("Failed to copy");
            }
        });

        function showToast(message) {
            toast.textContent = message;
            toast.classList.add("show");

            setTimeout(() => {
                toast.classList.remove("show");
            }, 2000);
        }

        setTimeout(() => {
            copyBtn.innerHTML = `
                <p id="emailText" class="plus-jakarta-sans-semi-bold" style="color: #4a4a4a;">
                    ${email}
                </p>
                <i class="bi bi-copy"></i>
            `;
        }, 1500);

    } catch (err) {
        alert("Gagal copy, browser tidak mendukung 😢");
    }
});