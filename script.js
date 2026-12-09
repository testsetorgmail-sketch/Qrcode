"use strict";

/* ==========================================
RAFZ QR GENERATOR
QR Generator + Animated Particle Background
========================================== */

const $ = (selector) => document.querySelector(selector);

let activeType = "url";
let lastPayload = "";

/* ==========================================
QR FORM TEMPLATES
========================================== */

const fieldTemplates = {
url: "<div class="field-group"> <label for="urlInput">Website URL</label> <input id="urlInput" type="url" placeholder="https://example.com"> </div>",

text: "<div class="field-group"> <label for="textInput">Your Text</label> <textarea id="textInput" placeholder="Tulis sesuatu..."></textarea> </div>",

wifi: "<div class="field-group"> <label for="wifiName">Wi-Fi Name (SSID)</label> <input id="wifiName" placeholder="Nama Wi-Fi"> </div> <div class="field-group"> <label for="wifiPassword">Password</label> <input id="wifiPassword" type="text" placeholder="Password Wi-Fi"> </div> <div class="field-group"> <label for="wifiSecurity">Security</label> <select id="wifiSecurity"> <option value="WPA">WPA / WPA2</option> <option value="WEP">WEP</option> <option value="nopass">No Password</option> </select> </div>",

email: "<div class="field-group"> <label for="emailAddress">Email Address</label> <input id="emailAddress" type="email" placeholder="hello@example.com"> </div> <div class="field-group"> <label for="emailSubject">Subject</label> <input id="emailSubject" placeholder="Subject email"> </div> <div class="field-group"> <label for="emailBody">Message</label> <textarea id="emailBody" placeholder="Isi pesan..."></textarea> </div>",

phone: "<div class="field-group"> <label for="phoneNumber">Phone Number</label> <input id="phoneNumber" type="tel" placeholder="+628123456789"> </div>",

sms: "<div class="field-group"> <label for="smsNumber">Phone Number</label> <input id="smsNumber" type="tel" placeholder="+628123456789"> </div> <div class="field-group"> <label for="smsMessage">Message</label> <textarea id="smsMessage" placeholder="Pesan SMS..."></textarea> </div>",

contact: "<div class="field-group"> <label for="contactName">Full Name</label> <input id="contactName" placeholder="Nama lengkap"> </div> <div class="field-group"> <label for="contactPhone">Phone Number</label> <input id="contactPhone" type="tel" placeholder="+628123456789"> </div> <div class="field-group"> <label for="contactEmail">Email</label> <input id="contactEmail" type="email" placeholder="hello@example.com"> </div> <div class="field-group"> <label for="contactCompany">Company</label> <input id="contactCompany" placeholder="Nama perusahaan"> </div>",

location: "<div class="field-group"> <label for="latitude">Latitude</label> <input id="latitude" type="number" step="any" placeholder="-6.200000"> </div> <div class="field-group"> <label for="longitude">Longitude</label> <input id="longitude" type="number" step="any" placeholder="106.816666"> </div>"
};

/* ==========================================
TYPE SELECTION
========================================== */

function setType(type) {
if (!fieldTemplates[type]) return;

activeType = type;

const fields = $("#fields");
if (fields) {
fields.innerHTML = fieldTemplates[type];
}

document.querySelectorAll("[data-type]").forEach((card) => {
card.classList.toggle(
"active",
card.dataset.type === type
);
});

lastPayload = "";

const qrBox = $("#qrcode");
const placeholder = $(".qr-placeholder");

if (qrBox) qrBox.innerHTML = "";
if (placeholder) placeholder.style.display = "flex";

const caption = $("#previewCaption");
if (caption) caption.textContent = "Your QR code will appear here.";
}

/* ==========================================
PAYLOAD HELPERS
========================================== */

function escapeWifi(value) {
return String(value)
.replace(/\/g, "\\")
.replace(/;/g, "\;")
.replace(/,/g, "\,")
.replace(/:/g, "\:")
.replace(/"/g, '\"');
}

function getValue(id) {
const element = document.getElementById(id);
return element ? element.value.trim() : "";
}

function buildPayload() {
switch (activeType) {
case "url": {
const value = getValue("urlInput");

  if (!value) throw new Error("Masukkan URL terlebih dahulu.");

  let parsed;

  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Format URL tidak valid.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("URL harus menggunakan HTTP atau HTTPS.");
  }

  return parsed.href;
}

case "text": {
  const value = getValue("textInput");

  if (!value) throw new Error("Masukkan teks terlebih dahulu.");

  return value;
}

case "wifi": {
  const name = getValue("wifiName");
  const password = getValue("wifiPassword");
  const security = getValue("wifiSecurity");

  if (!name) throw new Error("Masukkan nama Wi-Fi.");

  if (security !== "nopass" && !password) {
    throw new Error("Masukkan password Wi-Fi.");
  }

  return `WIFI:T:${security};S:${escapeWifi(name)};P:${security === "nopass" ? "" : escapeWifi(password)};;`;
}

case "email": {
  const address = getValue("emailAddress");

  if (!address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    throw new Error("Masukkan alamat email yang valid.");
  }

  const subject = encodeURIComponent(getValue("emailSubject"));
  const body = encodeURIComponent(getValue("emailBody"));

  return `mailto:${address}?subject=${subject}&body=${body}`;
}

case "phone": {
  const phone = getValue("phoneNumber");

  if (!phone) throw new Error("Masukkan nomor telepon.");

  return `tel:${phone}`;
}

case "sms": {
  const phone = getValue("smsNumber");
  const message = getValue("smsMessage");

  if (!phone) throw new Error("Masukkan nomor telepon.");

  return `SMSTO:${phone}:${message}`;
}

case "contact": {
  const name = getValue("contactName");
  const phone = getValue("contactPhone");
  const email = getValue("contactEmail");
  const company = getValue("contactCompany");

  if (!name) throw new Error("Masukkan nama kontak.");

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${name}`,
    `TEL:${phone}`,
    `EMAIL:${email}`,
    `ORG:${company}`,
    "END:VCARD"
  ].join("\n");
}

case "location": {
  const lat = getValue("latitude");
  const lon = getValue("longitude");

  if (lat === "" || lon === "") {
    throw new Error("Masukkan latitude dan longitude.");
  }

  const latitude = Number(lat);
  const longitude = Number(lon);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Koordinat lokasi tidak valid.");
  }

  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}

default:
  throw new Error("Tipe QR tidak dikenali.");

}
}

/* ==========================================
QR GENERATOR
========================================== */

function generateQR() {
const qrBox = $("#qrcode");
const placeholder = $(".qr-placeholder");

if (!qrBox) return;

if (typeof QRCode === "undefined") {
alert("Library QR belum berhasil dimuat. Periksa koneksi internet.");
return;
}

let payload;

try {
payload = buildPayload();
} catch (error) {
alert(error.message);
return;
}

const size = Number($("#qrSize")?.value || 220);
const darkColor = $("#darkColor")?.value || "#000000";
const lightColor = $("#lightColor")?.value || "#ffffff";
const correction = $("#correction")?.value || "H";

const level = QRCode.CorrectLevel[correction] ?? QRCode.CorrectLevel.H;

qrBox.innerHTML = "";
qrBox.style.background = lightColor;
qrBox.style.padding = "10px";

try {
new QRCode(qrBox, {
text: payload,
width: size,
height: size,
colorDark: darkColor,
colorLight: lightColor,
correctLevel: level
});

lastPayload = payload;

if (placeholder) placeholder.style.display = "none";

const caption = $("#previewCaption");
if (caption) caption.textContent = "QR code generated successfully.";

const downloadButton = $("#downloadBtn");
const copyButton = $("#copyBtn");

if (downloadButton) downloadButton.disabled = false;
if (copyButton) copyButton.disabled = false;

} catch (error) {
console.error(error);
alert("Gagal membuat QR code. Coba ukuran yang lebih kecil.");
}
}

/* ==========================================
DOWNLOAD QR
========================================== */

function downloadQR() {
const qrBox = $("#qrcode");

if (!qrBox || !lastPayload) {
alert("Buat QR code terlebih dahulu.");
return;
}

const canvas = qrBox.querySelector("canvas");
const imageElement = qrBox.querySelector("img");

let imageData = "";

if (canvas) {
imageData = canvas.toDataURL("image/png");
} else if (imageElement && imageElement.src) {
imageData = imageElement.src;
}

if (!imageData) {
alert("QR code belum siap diunduh.");
return;
}

const link = document.createElement("a");

link.href = imageData;
link.download = "RafzQrGenerator.png";

document.body.appendChild(link);
link.click();
link.remove();
}

/* ==========================================
COPY QR PAYLOAD
========================================== */

async function copyQR() {
if (!lastPayload) {
alert("Buat QR code terlebih dahulu.");
return;
}

try {
await navigator.clipboard.writeText(lastPayload);
alert("QR content berhasil disalin!");
} catch {
const textarea = document.createElement("textarea");

textarea.value = lastPayload;
document.body.appendChild(textarea);

textarea.select();
document.execCommand("copy");

textarea.remove();

alert("QR content berhasil disalin!");

}
}

/* ==========================================
BUTTON EVENTS
========================================== */

document.addEventListener("DOMContentLoaded", () => {
const generateButton = $("#generateBtn");
const downloadButton = $("#downloadBtn");
const copyButton = $("#copyBtn");

document.querySelectorAll("[data-type]").forEach((card) => {
card.addEventListener("click", () => {
setType(card.dataset.type);
});
});

if (generateButton) {
generateButton.addEventListener("click", generateQR);
}

if (downloadButton) {
downloadButton.addEventListener("click", downloadQR);
downloadButton.disabled = true;
}

if (copyButton) {
copyButton.addEventListener("click", copyQR);
copyButton.disabled = true;
}

["qrSize", "darkColor", "lightColor", "correction"].forEach((id) => {
const element = document.getElementById(id);

if (element) {
  element.addEventListener("change", () => {
    if (lastPayload) generateQR();
  });
}

});

const year = $("#year");
if (year) year.textContent = new Date().getFullYear();

setType("url");

/* ======================================
SCROLL REVEAL
====================================== */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
const observer = new IntersectionObserver((entries) => {
entries.forEach((entry) => {
if (entry.isIntersecting) {
entry.target.classList.add("visible");
observer.unobserve(entry.target);
}
});
}, {
threshold: 0.12
});

revealElements.forEach((element) => observer.observe(element));

} else {
revealElements.forEach((element) => {
element.classList.add("visible");
});
}
});

/* ==========================================
ANIMATED PARTICLE BACKGROUND
========================================== */

(() => {
const canvas = document.getElementById("particleCanvas");

if (!canvas) return;

const ctx = canvas.getContext("2d");

if (!ctx) return;

const reducedMotion = window.matchMedia(
"(prefers-reduced-motion: reduce)"
);

let particles = [];
let width = 0;
let height = 0;
let animationId = null;

const isMobile = window.innerWidth <= 700;
const particleCount = isMobile ? 42 : 76;

const pointer = {
x: -1000,
y: -1000
};

let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

function resizeCanvas() {
width = window.innerWidth;
height = window.innerHeight;
dpr = Math.min(window.devicePixelRatio || 1, 1.5);

canvas.width = width * dpr;
canvas.height = height * dpr;

canvas.style.width = `${width}px`;
canvas.style.height = `${height}px`;

ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

createParticles();

}

function createParticles() {
particles = [];

const count = window.innerWidth <= 700 ? 42 : 76;

for (let i = 0; i < count; i++) {
  particles.push({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    radius: Math.random() * 1.4 + 0.5
  });
}

}

function drawParticles() {
ctx.clearRect(0, 0, width, height);

for (const particle of particles) {
  particle.x += particle.vx;
  particle.y += particle.vy;

  if (particle.x < 0 || particle.x > width) {
    particle.vx *= -1;
  }

  if (particle.y < 0 || particle.y > height) {
    particle.vy *= -1;
  }

  if (window.innerWidth > 700) {
    const dx = pointer.x - particle.x;
    const dy = pointer.y - particle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 130 && distance > 0) {
      particle.x -= dx / distance * 0.15;
      particle.y -= dy / distance * 0.15;
    }
  }

  ctx.beginPath();
  ctx.arc(
    particle.x,
    particle.y,
    particle.radius,
    0,
    Math.PI * 2
  );

  ctx.fillStyle = "rgba(210, 220, 235, 0.55)";
  ctx.fill();
}

for (let i = 0; i < particles.length; i++) {
  for (let j = i + 1; j < particles.length; j++) {
    const dx = particles[i].x - particles[j].x;
    const dy = particles[i].y - particles[j].y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 115) {
      ctx.beginPath();
      ctx.moveTo(particles[i].x, particles[i].y);
      ctx.lineTo(particles[j].x, particles[j].y);

      ctx.strokeStyle = `rgba(180, 195, 215, ${0.12 * (1 - distance / 115)})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  }
}

}

function animate() {
if (document.hidden || reducedMotion.matches) {
animationId = null;
return;
}

drawParticles();

animationId = requestAnimationFrame(animate);

}

function startAnimation() {
if (
animationId === null &&
!document.hidden &&
!reducedMotion.matches
) {
animationId = requestAnimationFrame(animate);
}
}

function stopAnimation() {
if (animationId !== null) {
cancelAnimationFrame(animationId);
animationId = null;
}
}

window.addEventListener("resize", resizeCanvas);

window.addEventListener("pointermove", (event) => {
pointer.x = event.clientX;
pointer.y = event.clientY;
}, { passive: true });

document.addEventListener("visibilitychange", () => {
if (document.hidden) {
stopAnimation();
} else {
startAnimation();
}
});

if (reducedMotion.addEventListener) {
reducedMotion.addEventListener("change", () => {
if (reducedMotion.matches) {
stopAnimation();
ctx.clearRect(0, 0, width, height);
} else {
startAnimation();
}
});
}

resizeCanvas();
startAnimation();
})();