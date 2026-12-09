// ==========================================
// RAFZ QR GENERATOR
// VERSION 4.0
// COMPLETE EDITION
// ==========================================

"use strict";

// ==========================================
// DOM HELPER
// ==========================================

const $ = id => document.getElementById(id);

const select = selector => document.querySelector(selector);

let currentType = "url";
let generatedData = "";
let qrInstance = null;


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    initializeYear();
    initializeTypes();
    initializeFields();
    initializeGenerator();
    initializeStackAnimation();
    initializeParticles();

    console.log("RafzQrGenerator V4.0 Ready.");

});


// ==========================================
// YEAR
// ==========================================

function initializeYear() {

    const year = $("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

}


// ==========================================
// QR TYPE FIELDS
// ==========================================

const typeFields = {

    url: `
        <div class="field">
            <label>Website URL</label>
            <input
                type="text"
                id="urlInput"
                placeholder="https://example.com"
                autocomplete="url"
                inputmode="url"
            >
            <small>Masukkan link website yang ingin dijadikan QR.</small>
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
            <input type="email" id="emailAddress"
                placeholder="hello@example.com">
        </div>

        <div class="field">
            <label>Subject</label>
            <input id="emailSubject" placeholder="Subject email">
        </div>

        <div class="field">
            <label>Message</label>
            <textarea id="emailMessage"
                placeholder="Pesan email..."></textarea>
        </div>
    `,

    phone: `
        <div class="field">
            <label>Phone number</label>
            <input type="tel" id="phoneNumber"
                placeholder="+628123456789">
        </div>
    `,

    sms: `
        <div class="field">
            <label>Phone number</label>
            <input type="tel" id="smsNumber"
                placeholder="+628123456789">
        </div>

        <div class="field">
            <label>Message</label>
            <textarea id="smsMessage"
                placeholder="Isi pesan..."></textarea>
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
            <input type="email" id="contactEmail"
                placeholder="email@example.com">
        </div>

        <div class="field">
            <label>Organization</label>
            <input id="contactOrg" placeholder="Nama organisasi">
        </div>
    `,

    location: `
        <div class="field">
            <label>Latitude</label>
            <input type="number" step="any"
                id="latitude" placeholder="-6.200000">
        </div>

        <div class="field">
            <label>Longitude</label>
            <input type="number" step="any"
                id="longitude" placeholder="106.816666">
        </div>

        <small>Masukkan koordinat Google Maps.</small>
    `

};


// ==========================================
// TYPE SELECTION
// ==========================================

function initializeTypes() {

    const grid = $("typeGrid");

    if (!grid) return;

    grid.addEventListener("click", event => {

        const button = event.target.closest(".type-card");

        if (!button || !grid.contains(button)) return;

        const type = button.dataset.type;

        if (!typeFields[type]) return;

        currentType = type;

        grid.querySelectorAll(".type-card").forEach(item => {
            item.classList.toggle("active", item === button);
        });

        initializeFields();

        resetPreview();

        clearError();

        // Mobile configuration navigation

        if (window.innerWidth <= 700) {

            setTimeout(() => {

                $("fields")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            }, 150);

        }

    });

}


// ==========================================
// DYNAMIC FIELDS
// ==========================================

function initializeFields() {

    const container = $("fields");

    if (!container) return;

    container.innerHTML = typeFields[currentType] || typeFields.url;

}


// ==========================================
// RESET PREVIEW
// ==========================================

function resetPreview() {

    const qr = $("qrcode");
    const placeholder = select(".qr-placeholder");

    if (qr) {

        qr.innerHTML = "";
        qr.style.display = "none";

    }

    if (placeholder) {

        placeholder.style.display = "flex";

    }

    generatedData = "";
    qrInstance = null;

    if ($("downloadBtn")) {
        $("downloadBtn").disabled = true;
    }

    if ($("copyBtn")) {
        $("copyBtn").disabled = true;
    }

    const caption = $("previewCaption");

    if (caption) {
        caption.textContent = "Belum ada QR code";
    }

}


// ==========================================
// ERROR HANDLING
// ==========================================

function showError(message) {

    const error = $("errorMsg");

    if (!error) return;

    error.textContent = message;

}

function clearError() {

    const error = $("errorMsg");

    if (error) {
        error.textContent = "";
    }

}


// ==========================================
// INPUT HELPER
// ==========================================

function valueOf(id) {

    return $(id)?.value?.trim() || "";

}

function escapeWifi(value) {

    return String(value).replace(/([\\;,:".])/g, "\\$1");

}


// ==========================================
// GET QR DATA
// ==========================================

function getQRData() {

    switch (currentType) {

        // WEBSITE

        case "url": {

            let value = valueOf("urlInput");

            if (!value) {
                throw new Error("Masukkan URL website terlebih dahulu.");
            }

            // Automatically add HTTPS

            if (!/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(value)) {
                value = "https://" + value;
            }

            let parsed;

            try {
                parsed = new URL(value);
            } catch {
                throw new Error("Alamat URL tidak valid.");
            }

            if (!["http:", "https:"].includes(parsed.protocol)) {
                throw new Error("URL harus menggunakan HTTP atau HTTPS.");
            }

            if (!parsed.hostname.includes(".")) {
                throw new Error("Masukkan alamat website yang valid.");
            }

            return parsed.href;

        }


        // TEXT

        case "text": {

            const value = valueOf("textInput");

            if (!value) {
                throw new Error("Masukkan teks terlebih dahulu.");
            }

            return value;

        }


        // WIFI

        case "wifi": {

            const name = valueOf("wifiName");
            const password = $("wifiPassword")?.value || "";
            const security = $("wifiSecurity")?.value || "WPA";

            if (!name) {
                throw new Error("Masukkan nama Wi-Fi.");
            }

            if (security !== "nopass" && !password) {
                throw new Error("Masukkan password Wi-Fi.");
            }

            return `WIFI:T:${security};S:${escapeWifi(name)};P:${escapeWifi(password)};;`;

        }


        // EMAIL

        case "email": {

            const email = valueOf("emailAddress");

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new Error("Masukkan alamat email yang valid.");
            }

            const subject = encodeURIComponent(
                $("emailSubject")?.value || ""
            );

            const message = encodeURIComponent(
                $("emailMessage")?.value || ""
            );

            return `mailto:${email}?subject=${subject}&body=${message}`;

        }


        // PHONE

        case "phone": {

            const phone = valueOf("phoneNumber");

            if (!phone) {
                throw new Error("Masukkan nomor telepon.");
            }

            return `tel:${phone}`;

        }


        // SMS

        case "sms": {

            const phone = valueOf("smsNumber");

            if (!phone) {
                throw new Error("Masukkan nomor telepon.");
            }

            const message = encodeURIComponent(
                $("smsMessage")?.value || ""
            );

            return `smsto:${phone}:${message}`;

        }


        // CONTACT

        case "contact": {

            const name = valueOf("contactName");
            const phone = valueOf("contactPhone");
            const email = valueOf("contactEmail");
            const org = valueOf("contactOrg");

            if (!name) {
                throw new Error("Masukkan nama kontak.");
            }

            const escapeVCard = value =>
                value.replace(/([\\,;])/g, "\\$1")
                     .replace(/\n/g, "\\n");

            return [
                "BEGIN:VCARD",
                "VERSION:3.0",
                `FN:${escapeVCard(name)}`,
                phone ? `TEL:${escapeVCard(phone)}` : "",
                email ? `EMAIL:${escapeVCard(email)}` : "",
                org ? `ORG:${escapeVCard(org)}` : "",
                "END:VCARD"
            ].filter(Boolean).join("\r\n");

        }


        // LOCATION

        case "location": {

            const lat = $("latitude")?.value;
            const lng = $("longitude")?.value;

            if (lat === "" || lng === "" || lat == null || lng == null) {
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

            throw new Error("Jenis QR tidak ditemukan.");

    }

}


// ==========================================
// GENERATOR EVENTS
// ==========================================

function initializeGenerator() {

    $("generateBtn")?.addEventListener("click", generateQR);

    $("downloadBtn")?.addEventListener("click", downloadQR);

    $("copyBtn")?.addEventListener("click", copyQRData);

}


// ==========================================
// GENERATE QR
// ==========================================

function generateQR() {

    try {

        clearError();

        if (typeof QRCode === "undefined") {
            throw new Error("QR Library belum dimuat. Periksa internet.");
        }

        const data = getQRData();

        const container = $("qrcode");

        if (!container) {
            throw new Error("QR preview tidak ditemukan.");
        }

        const size = Number($("qrSize")?.value || 240);

        const dark = $("darkColor")?.value || "#111111";

        const light = $("lightColor")?.value || "#ffffff";

        const correctionValue = $("correction")?.value || "M";

        const correction =
            QRCode.CorrectLevel[correctionValue] ??
            QRCode.CorrectLevel.M;

        if (!Number.isFinite(size) || size < 100 || size > 1000) {
            throw new Error("Ukuran QR tidak valid.");
        }

        container.innerHTML = "";

        container.style.display = "block";

        container.style.background = light;

        const placeholder = select(".qr-placeholder");

        if (placeholder) {
            placeholder.style.display = "none";
        }

        qrInstance = new QRCode(container, {

            text: data,

            width: size,
            height: size,

            colorDark: dark,
            colorLight: light,

            correctLevel: correction

        });

        generatedData = data;

        const caption = $("previewCaption");

        if (caption) {
            caption.textContent = currentType.toUpperCase() + " QR CODE";
        }

        if ($("downloadBtn")) {
            $("downloadBtn").disabled = false;
        }

        if ($("copyBtn")) {
            $("copyBtn").disabled = false;
        }

        // Mobile preview navigation

        if (window.innerWidth <= 700) {

            setTimeout(() => {

                $("qrFrame")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            }, 250);

        }

    } catch (error) {

        showError(error.message);

        console.error("QR Error:", error);

    }

}


// ==========================================
// DOWNLOAD QR PNG
// ==========================================

function downloadQR() {

    try {

        const container = $("qrcode");

        if (!container || !generatedData) {
            throw new Error("Buat QR code terlebih dahulu.");
        }

        const canvas = container.querySelector("canvas");

        const image = container.querySelector("img");

        let imageURL = "";

        if (canvas) {

            imageURL = canvas.toDataURL("image/png");

        } else if (image) {

            imageURL = image.src;

        }

        if (!imageURL) {
            throw new Error("QR code belum siap diunduh.");
        }

        const link = document.createElement("a");

        link.href = imageURL;

        link.download = "RafzQrGenerator.png";

        document.body.appendChild(link);

        link.click();

        link.remove();

    } catch (error) {

        showError(error.message);

    }

}


// ==========================================
// COPY QR DATA
// ==========================================

async function copyQRData() {

    if (!generatedData) return;

    const button = $("copyBtn");

    try {

        if (navigator.clipboard && window.isSecureContext) {

            await navigator.clipboard.writeText(generatedData);

        } else {

            const textarea = document.createElement("textarea");

            textarea.value = generatedData;

            textarea.style.position = "fixed";
            textarea.style.opacity = "0";

            document.body.appendChild(textarea);

            textarea.select();

            const success = document.execCommand("copy");

            textarea.remove();

            if (!success) {
                throw new Error("Gagal menyalin data.");
            }

        }

        if (button) {

            button.textContent = "Copied!";

            setTimeout(() => {
                button.textContent = "Copy";
            }, 1500);

        }

    } catch (error) {

        showError(error.message);

    }

}


// ==========================================
// STACKED SCROLL RENDERING
// FADE IN + FADE OUT
// ==========================================

function initializeStackAnimation() {

    const elements = document.querySelectorAll(
        ".reveal, .how-card, .feature-row"
    );

    if (!("IntersectionObserver" in window)) {

        elements.forEach(element => {
            element.classList.add("visible");
        });

        return;

    }

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            const element = entry.target;

            if (entry.isIntersecting) {

                element.classList.add("visible");

            } else {

                element.classList.remove("visible");

            }

        });

    }, {

        threshold: 0.12,

        rootMargin: "0px 0px -35px 0px"

    });

    elements.forEach((element, index) => {

        element.style.setProperty(
            "--reveal-delay",
            `${(index % 4) * 90}ms`
        );

        observer.observe(element);

    });

}


// ==========================================
// ABSTRACT PARTICLE FLOW
// SCROLL REACTIVE BACKGROUND
// ==========================================

function initializeParticles() {

    const canvas = $("particleCanvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let width = 0;
    let height = 0;

    let particles = [];

    let animationId = null;

    let scrollY = window.scrollY;
    let previousScroll = scrollY;

    let scrollVelocity = 0;

    let lastFrame = 0;

    const mobile = window.innerWidth < 700;

    const particleCount = mobile ? 35 : 75;

    const connectionDistance = mobile ? 85 : 125;

    // ======================================
    // RESIZE
    // ======================================

    function resize() {

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            1.5
        );

        width = window.innerWidth;

        height = window.innerHeight;

        canvas.width = width * dpr;

        canvas.height = height * dpr;

        canvas.style.width = width + "px";

        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        createParticles();

    }


    // ======================================
    // CREATE PARTICLES
    // ======================================

    function createParticles() {

        particles = [];

        for (let i = 0; i < particleCount; i++) {

            particles.push({

                x: Math.random() * width,

                y: Math.random() * height,

                size: Math.random() * 1.5 + .4,

                speedX: (Math.random() - .5) * .35,

                speedY: (Math.random() - .5) * .35,

                opacity: Math.random() * .5 + .2,

                depth: Math.random() * .8 + .2,

                phase: Math.random() * Math.PI * 2

            });

        }

    }


    // ======================================
    // SCROLL TRACKING
    // ======================================

    window.addEventListener("scroll", () => {

        scrollY = window.scrollY;

    }, { passive: true });


    // ======================================
    // DRAW PARTICLES
    // ======================================

    function drawParticles(time) {

        ctx.clearRect(0, 0, width, height);

        const difference = scrollY - previousScroll;

        scrollVelocity += (
            difference - scrollVelocity
        ) * .12;

        previousScroll = scrollY;

        const influence = Math.max(
            -8,
            Math.min(8, scrollVelocity * .12)
        );


        // PARTICLE MOVEMENT

        particles.forEach(p => {

            p.phase += .008;

            const floatingX =
                Math.sin(time * .0004 + p.phase) * .25;

            const floatingY =
                Math.cos(time * .0005 + p.phase) * .25;

            p.x += p.speedX + floatingX;

            p.y += p.speedY + floatingY;

            // Scroll reaction

            p.y -= influence * p.depth;

            // Loop boundaries

            if (p.y < -10) p.y = height + 10;

            if (p.y > height + 10) p.y = -10;

            if (p.x < -10) p.x = width + 10;

            if (p.x > width + 10) p.x = -10;

            // Pulse

            const pulse =
                Math.sin(time * .001 + p.phase) * .15;

            const alpha = Math.max(
                .05,
                Math.min(.85, p.opacity + pulse)
            );

            // Main particle

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(255,255,255,${alpha})`;

            ctx.fill();

        });


        // ==================================
        // CONNECT PARTICLES
        // ==================================

        for (let i = 0; i < particles.length; i++) {

            for (let j = i + 1; j < particles.length; j++) {

                const p1 = particles[i];

                const p2 = particles[j];

                const dx = p1.x - p2.x;

                const dy = p1.y - p2.y;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                if (distance < connectionDistance) {

                    const opacity =
                        (1 - distance / connectionDistance) * .13;

                    ctx.beginPath();

                    ctx.moveTo(p1.x, p1.y);

                    ctx.lineTo(p2.x, p2.y);

                    ctx.strokeStyle =
                        `rgba(220,220,220,${opacity})`;

                    ctx.lineWidth = .6;

                    ctx.stroke();

                }

            }

        }

    }


    // ======================================
    // ANIMATION LOOP
    // ======================================

    function animate(time) {

        // Limit rendering on mobile

        if (time - lastFrame >= 30) {

            drawParticles(time);

            lastFrame = time;

        }

        animationId = requestAnimationFrame(animate);

    }


    // ======================================
    // VISIBILITY OPTIMIZATION
    // ======================================

    function startAnimation() {

        if (animationId) return;

        animationId = requestAnimationFrame(animate);

    }

    function stopAnimation() {

        if (!animationId) return;

        cancelAnimationFrame(animationId);

        animationId = null;

    }

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            stopAnimation();

        } else {

            startAnimation();

        }

    });


    // ======================================
    // INITIALIZE
    // ======================================

    resize();

    window.addEventListener("resize", resize);

    startAnimation();

}


// ==========================================
// END RAFZ QR GENERATOR V4.0
// ==========================================