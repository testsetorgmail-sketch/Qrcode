// ==========================================
// RAFZ Q R GENERATOR
// VERSION 2.0
// ==========================================

"use strict";

const $ = (id) => document.getElementById(id);

let currentType = "url";
let qrInstance = null;
let generatedData = "";

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    $("year").textContent = new Date().getFullYear();

    initializeTypes();
    initializeFields();
    initializeGenerator();
    initializeParticles();
    initializeStackAnimation();

});


// ==========================================
// QR TYPE CONFIGURATION
// ==========================================

const typeFields = {

    url: `
        <div class="field">
            <label>Website URL</label>
            <input
                type="url"
                id="urlInput"
                placeholder="https://example.com"
                autocomplete="url"
            >
            <small>Masukkan alamat website lengkap.</small>
        </div>
    `,

    text: `
        <div class="field">
            <label>Your text</label>
            <textarea
                id="textInput"
                placeholder="Tuliskan sesuatu..."
            ></textarea>
        </div>
    `,

    wifi: `
        <div class="field">
            <label>Network name (SSID)</label>
            <input id="wifiName" placeholder="Nama Wi-Fi">
        </div>

        <div class="field">
            <label>Password</label>
            <input id="wifiPassword" placeholder="Password Wi-Fi">
        </div>

        <div class="field">
            <label>Security</label>
            <select id="wifiSecurity">
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No password</option>
            </select>
        </div>
    `,

    email: `
        <div class="field">
            <label>Email address</label>
            <input
                type="email"
                id="emailAddress"
                placeholder="hello@example.com"
            >
        </div>

        <div class="field">
            <label>Subject</label>
            <input id="emailSubject" placeholder="Subject email">
        </div>

        <div class="field">
            <label>Message</label>
            <textarea id="emailMessage" placeholder="Pesan email..."></textarea>
        </div>
    `,

    phone: `
        <div class="field">
            <label>Phone number</label>
            <input
                type="tel"
                id="phoneNumber"
                placeholder="+628123456789"
            >
        </div>
    `,

    sms: `
        <div class="field">
            <label>Phone number</label>
            <input
                type="tel"
                id="smsNumber"
                placeholder="+628123456789"
            >
        </div>

        <div class="field">
            <label>Message</label>
            <textarea id="smsMessage" placeholder="Isi pesan..."></textarea>
        </div>
    `,

    contact: `
        <div class="field">
            <label>Full name</label>
            <input id="contactName" placeholder="Nama lengkap">
        </div>

        <div class="field">
            <label>Phone number</label>
            <input id="contactPhone" placeholder="+628123456789">
        </div>

        <div class="field">
            <label>Email</label>
            <input id="contactEmail" type="email" placeholder="email@example.com">
        </div>

        <div class="field">
            <label>Organization</label>
            <input id="contactOrg" placeholder="Nama organisasi (opsional)">
        </div>
    `,

    location: `
        <div class="field">
            <label>Latitude</label>
            <input
                type="number"
                step="any"
                id="latitude"
                placeholder="-6.200000"
            >
        </div>

        <div class="field">
            <label>Longitude</label>
            <input
                type="number"
                step="any"
                id="longitude"
                placeholder="106.816666"
            >
        </div>

        <small>Masukkan koordinat lokasi Google Maps.</small>
    `

};


// ==========================================
// INITIALIZE QR TYPES
// ==========================================

function initializeTypes() {

    const buttons = document.querySelectorAll(".type-card");

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            buttons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            currentType = button.dataset.type;

            initializeFields();

            $("errorMsg").textContent = "";

            $("previewCaption").textContent = "Belum ada QR code";

            $("qrcode").innerHTML = "";
            $("qrcode").style.display = "none";

            $(".qr-placeholder").style.display = "flex";

            generatedData = "";

            $("downloadBtn").disabled = true;
            $("copyBtn").disabled = true;

            // Scroll kecil menuju konfigurasi
            if (window.innerWidth < 700) {

                $("fields").scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            }

        });

    });

}


// ==========================================
// DYNAMIC INPUT FIELDS
// ==========================================

function initializeFields() {

    const fields = $("fields");

    fields.innerHTML = typeFields[currentType];

}


// ==========================================
// GET QR DATA
// ==========================================

function getQRData() {

    switch (currentType) {

        case "url": {

            const value = $("urlInput").value.trim();

            if (!value) {
                throw new Error("Masukkan URL website terlebih dahulu.");
            }

            let parsed;

            try {
                parsed = new URL(value);
            } catch {
                throw new Error("Format URL tidak valid.");
            }

            if (!["http:", "https:"].includes(parsed.protocol)) {
                throw new Error("URL harus menggunakan HTTP atau HTTPS.");
            }

            return value;
        }


        case "text": {

            const value = $("textInput").value.trim();

            if (!value) {
                throw new Error("Masukkan teks terlebih dahulu.");
            }

            return value;
        }


        case "wifi": {

            const name = $("wifiName").value.trim();
            const password = $("wifiPassword").value;
            const security = $("wifiSecurity").value;

            if (!name) {
                throw new Error("Masukkan nama jaringan Wi-Fi.");
            }

            const escapeWifi = value =>
                value.replace(/([\\;,:"])/g, "\\$1");

            return `WIFI:T:${security};S:${escapeWifi(name)};P:${escapeWifi(password)};;`;
        }


        case "email": {

            const email = $("emailAddress").value.trim();

            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new Error("Masukkan alamat email yang valid.");
            }

            const subject = encodeURIComponent(
                $("emailSubject").value
            );

            const message = encodeURIComponent(
                $("emailMessage").value
            );

            return `mailto:${email}?subject=${subject}&body=${message}`;
        }


        case "phone": {

            const phone = $("phoneNumber").value.trim();

            if (!phone) {
                throw new Error("Masukkan nomor telepon.");
            }

            return `tel:${phone}`;
        }


        case "sms": {

            const phone = $("smsNumber").value.trim();

            if (!phone) {
                throw new Error("Masukkan nomor telepon.");
            }

            const message = encodeURIComponent(
                $("smsMessage").value
            );

            return `smsto:${phone}:${message}`;
        }


        case "contact": {

            const name = $("contactName").value.trim();
            const phone = $("contactPhone").value.trim();
            const email = $("contactEmail").value.trim();
            const org = $("contactOrg").value.trim();

            if (!name) {
                throw new Error("Masukkan nama kontak.");
            }

            return [
                "BEGIN:VCARD",
                "VERSION:3.0",
                `FN:${name}`,
                `TEL:${phone}`,
                `EMAIL:${email}`,
                `ORG:${org}`,
                "END:VCARD"
            ].join("\n");
        }


        case "location": {

            const lat = $("latitude").value.trim();
            const lng = $("longitude").value.trim();

            if (lat === "" || lng === "") {
                throw new Error("Masukkan latitude dan longitude.");
            }

            const latitude = Number(lat);
            const longitude = Number(lng);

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
            throw new Error("Jenis QR tidak dikenal.");

    }

}


// ==========================================
// GENERATOR
// ==========================================

function initializeGenerator() {

    $("generateBtn").addEventListener("click", generateQR);

    $("downloadBtn").addEventListener("click", downloadQR);

    $("copyBtn").addEventListener("click", copyQRData);

}


function generateQR() {

    try {

        if (typeof QRCode === "undefined") {
            throw new Error("QR Library gagal dimuat. Periksa koneksi internet.");
        }

        const data = getQRData();

        const size = Number($("qrSize").value);

        const dark = $("darkColor").value;
        const light = $("lightColor").value;

        const correction = QRCode.CorrectLevel[
            $("correction").value
        ];

        const qrContainer = $("qrcode");

        qrContainer.innerHTML = "";

        qrContainer.style.display = "block";

        $(".qr-placeholder").style.display = "none";

        qrContainer.style.background = light;

        qrInstance = new QRCode(qrContainer, {

            text: data,

            width: size,
            height: size,

            colorDark: dark,
            colorLight: light,

            correctLevel: correction

        });

        generatedData = data;

        $("previewCaption").textContent =
            currentType.toUpperCase() + " QR CODE";

        $("downloadBtn").disabled = false;
        $("copyBtn").disabled = false;

        $("errorMsg").textContent = "";

    } catch (error) {

        $("errorMsg").textContent = error.message;

    }

}


// ==========================================
// DOWNLOAD PNG
// ==========================================

function downloadQR() {

    const container = $("qrcode");

    const canvas = container.querySelector("canvas");
    const img = container.querySelector("img");

    let imageData = null;

    if (canvas) {

        imageData = canvas.toDataURL("image/png");

    } else if (img) {

        imageData = img.src;

    }

    if (!imageData) {
        $("errorMsg").textContent = "QR code belum tersedia.";
        return;
    }

    const link = document.createElement("a");

    link.href = imageData;
    link.download = "RafzQrGenerator.png";

    document.body.appendChild(link);

    link.click();

    link.remove();

}


// ==========================================
// COPY QR DATA
// ==========================================

async function copyQRData() {

    if (!generatedData) return;

    try {

        await navigator.clipboard.writeText(generatedData);

        $("copyBtn").textContent = "Copied!";

        setTimeout(() => {
            $("copyBtn").textContent = "Copy";
        }, 1500);

    } catch {

        $("errorMsg").textContent =
            "Tidak bisa menyalin. Browser mungkin membatasi clipboard.";

    }

}


// ==========================================
// STACKED SCROLL ANIMATION
// ==========================================

function initializeStackAnimation() {

    const elements = document.querySelectorAll(
        ".reveal, .how-card, .feature-row"
    );

    if (!("IntersectionObserver" in window)) {
        return;
    }

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            }

        });

    }, {

        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"

    });

    elements.forEach((element, index) => {

        element.style.setProperty(
            "--reveal-delay",
            `${(index % 3) * 100}ms`
        );

        observer.observe(element);

    });

}


// ==========================================
// PARTICLE BACKGROUND
// ==========================================

function initializeParticles() {

    const canvas = $("particleCanvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let particles = [];

    function resize() {

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;

        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        particles = [];

        const count = Math.min(
            65,
            Math.floor(window.innerWidth / 7)
        );

        for (let i = 0; i < count; i++) {

            particles.push({

                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,

                size: Math.random() * 1.5 + .4,

                speedX: (Math.random() - .5) * .25,
                speedY: (Math.random() - .5) * .25,

                alpha: Math.random() * .5 + .15

            });

        }

    }


    function animate() {

        ctx.clearRect(
            0,
            0,
            window.innerWidth,
            window.innerHeight
        );

        particles.forEach(p => {

            p.x += p.speedX;
            p.y += p.speedY;

            if (p.x < 0) p.x = window.innerWidth;
            if (p.x > window.innerWidth) p.x = 0;

            if (p.y < 0) p.y = window.innerHeight;
            if (p.y > window.innerHeight) p.y = 0;

            ctx.beginPath();

            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

            ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;

            ctx.fill();

        });

        requestAnimationFrame(animate);

    }

    resize();

    animate();

    window.addEventListener("resize", resize);

}


// ==========================================
// END
// ==========================================