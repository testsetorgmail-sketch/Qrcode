"use strict";

const $ = (id) => document.getElementById(id);
const fields = $("fields");
const qrBox = $("qrcode");
let activeType = "url";
let lastPayload = "";
let qrInstance = null;

const fieldTemplates = {
  url: `<div class="field"><label for="urlValue">Website URL</label><input id="urlValue" type="url" placeholder="https://example.com" autocomplete="url"><small>Gunakan alamat lengkap, termasuk https://</small></div>`,
  text: `<div class="field"><label for="textValue">Teks kamu</label><textarea id="textValue" placeholder="Tulis pesan atau informasi di sini..."></textarea></div>`,
  wifi: `<div class="field"><label for="wifiName">Nama jaringan (SSID)</label><input id="wifiName" placeholder="Nama Wi-Fi"></div><div class="field"><label for="wifiPassword">Password</label><input id="wifiPassword" type="text" placeholder="Password Wi-Fi"></div><div class="field"><label for="wifiSecurity">Keamanan jaringan</label><select id="wifiSecurity"><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">Tanpa password</option></select><small>Pastikan detail jaringan benar sebelum membagikan QR.</small></div>`,
  email: `<div class="field"><label for="emailAddress">Alamat email</label><input id="emailAddress" type="email" placeholder="hello@example.com"></div><div class="field"><label for="emailSubject">Subjek (opsional)</label><input id="emailSubject" placeholder="Halo!"></div><div class="field"><label for="emailBody">Pesan (opsional)</label><textarea id="emailBody" placeholder="Tulis pesan..."></textarea></div>`,
  phone: `<div class="field"><label for="phoneNumber">Nomor telepon</label><input id="phoneNumber" type="tel" placeholder="+628123456789"></div>`,
  sms: `<div class="field"><label for="smsNumber">Nomor tujuan</label><input id="smsNumber" type="tel" placeholder="+628123456789"></div><div class="field"><label for="smsMessage">Isi pesan</label><textarea id="smsMessage" placeholder="Tulis pesan SMS..."></textarea></div>`,
  contact: `<div class="field"><label for="contactName">Nama lengkap</label><input id="contactName" placeholder="Nama kontak"></div><div class="field"><label for="contactPhone">Nomor telepon</label><input id="contactPhone" type="tel" placeholder="+628123456789"></div><div class="field"><label for="contactEmail">Email (opsional)</label><input id="contactEmail" type="email" placeholder="hello@example.com"></div><div class="field"><label for="contactOrg">Organisasi (opsional)</label><input id="contactOrg" placeholder="Nama perusahaan"></div>`,
  location: `<div class="field"><label for="latitude">Latitude</label><input id="latitude" type="number" step="any" placeholder="-6.200000"></div><div class="field"><label for="longitude">Longitude</label><input id="longitude" type="number" step="any" placeholder="106.816666"></div><small style="color:#777;font-size:10px">Masukkan koordinat lokasi. Kamu bisa mendapatkannya dari Google Maps.</small>`
};

function value(id) { return $(id)?.value.trim() || ""; }
function setType(type) {
  activeType = type;
  document.querySelectorAll(".type-card").forEach(card => card.classList.toggle("active", card.dataset.type === type));
  fields.innerHTML = fieldTemplates[type];
  $("errorMsg").textContent = "";
}
function buildPayload() {
  switch (activeType) {
    case "url": {
      const url = value("urlValue");
      if (!url) throw new Error("Masukkan URL website terlebih dahulu.");
      let parsed;
      try { parsed = new URL(url); } catch { throw new Error("Format URL belum valid. Contoh: https://example.com"); }
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("URL harus menggunakan http:// atau https://.");
      return url;
    }
    case "text": {
      const text = value("textValue");
      if (!text) throw new Error("Masukkan teks terlebih dahulu.");
      return text;
    }
    case "wifi": {
      const ssid = value("wifiName"), pass = value("wifiPassword"), security = value("wifiSecurity");
      if (!ssid) throw new Error("Masukkan nama jaringan Wi-Fi.");
      if (security !== "nopass" && !pass) throw new Error("Masukkan password Wi-Fi.");
      return `WIFI:T:${security};S:${ssid.replace(/[\\;,":]/g, "\\$&")};${security === "nopass" ? "" : `P:${pass.replace(/[\\;,":]/g, "\\$&")};`}H:false;;`;
    }
    case "email": {
      const email = value("emailAddress");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Masukkan alamat email yang valid.");
      return `mailto:${email}?subject=${encodeURIComponent(value("emailSubject"))}&body=${encodeURIComponent(value("emailBody"))}`;
    }
    case "phone": {
      const phone = value("phoneNumber");
      if (!phone) throw new Error("Masukkan nomor telepon.");
      return `tel:${phone.replace(/\s/g, "")}`;
    }
    case "sms": {
      const phone = value("smsNumber");
      if (!phone) throw new Error("Masukkan nomor tujuan SMS.");
      return `SMSTO:${phone.replace(/\s/g, "")}:${value("smsMessage")}`;
    }
    case "contact": {
      const name = value("contactName"), phone = value("contactPhone");
      if (!name || !phone) throw new Error("Nama dan nomor telepon wajib diisi.");
      return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\n${value("contactEmail") ? `EMAIL:${value("contactEmail")}\n` : ""}${value("contactOrg") ? `ORG:${value("contactOrg")}\n` : ""}END:VCARD`;
    }
    case "location": {
      const lat = Number(value("latitude")), lon = Number(value("longitude"));
      if (!value("latitude") || !value("longitude") || !Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) throw new Error("Masukkan koordinat latitude (-90 sampai 90) dan longitude (-180 sampai 180) yang valid.");
      return `https://www.google.com/maps?q=${lat},${lon}`;
    }
  }
}

function generate() {
  $("errorMsg").textContent = "";
  let payload;
  try { payload = buildPayload(); }
  catch (err) { $("errorMsg").textContent = err.message; return; }
  const size = Number($("qrSize").value);
  const dark = $("darkColor").value, light = $("lightColor").value;
  const correction = $("correction").value;
  qrBox.innerHTML = "";
  qrBox.style.display = "block";
  $("qrFrame").style.background = "transparent";
  $("qrFrame").style.borderColor = "transparent";
  try {
    qrInstance = new QRCode(qrBox, {
      text: payload, width: size, height: size,
      colorDark: dark, colorLight: light,
      correctLevel: QRCode.CorrectLevel[correction]
    });
    lastPayload = payload;
    $("qrFrame").querySelector(".qr-placeholder").style.display = "none";
    $("previewCaption").textContent = `${activeType.toUpperCase()} · ${payload.length} characters`;
    $("downloadBtn").disabled = false;
    $("copyBtn").disabled = false;
  } catch (err) {
    qrBox.style.display = "none";
    $("errorMsg").textContent = "QR gagal dibuat. Coba kurangi panjang teks atau gunakan ukuran lain.";
  }
}
function getQrImage() {
  const canvas = qrBox.querySelector("canvas");
  if (canvas) return canvas.toDataURL("image/png");
  const img = qrBox.querySelector("img");
  return img?.src || null;
}
function downloadQR() {
  const src = getQrImage();
  if (!src) return;
  const a = document.createElement("a");
  a.href = src; a.download = "rafz-qr-code.png";
  document.body.appendChild(a); a.click(); a.remove();
}
async function copyPayload() {
  if (!lastPayload) return;
  try {
    await navigator.clipboard.writeText(lastPayload);
    $("copyBtn").textContent = "Copied!";
    setTimeout(() => $("copyBtn").textContent = "Copy", 1400);
  } catch {
    $("errorMsg").textContent = "Clipboard tidak tersedia di browser ini. Salin data secara manual.";
  }
}

document.querySelectorAll(".type-card").forEach(card => card.addEventListener("click", () => setType(card.dataset.type)));
$("generateBtn").addEventListener("click", generate);
$("downloadBtn").addEventListener("click", downloadQR);
$("copyBtn").addEventListener("click", copyPayload);
["darkColor", "lightColor", "qrSize", "correction"].forEach(id => $(id).addEventListener("change", () => { if (lastPayload) generate(); }));
$("year").textContent = new Date().getFullYear();
setType("url");

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));