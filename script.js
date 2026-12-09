// ==========================================
// RAFZ QR GENERATOR
// VERSION 3.0
// STABLE EDITION
// ==========================================

"use strict";


// ==========================================
// DOM HELPER
// ==========================================

const $ = (id) => document.getElementById(id);

const select = (selector) => document.querySelector(selector);

let currentType = "url";
let generatedData = "";
let qrInstance = null;


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    try {

        initializeYear();
        initializeTypes();
        initializeFields();
        initializeGenerator();
        initializeParticles();
        initializeStackAnimation();

        console.log("RafzQrGenerator initialized successfully.");

    } catch (error) {

        console.error("Initialization error:", error);

    }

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
            <textarea
                id="emailMessage"
                placeholder="Pesan email..."
            ></textarea>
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
            <textarea
                id="smsMessage"
                placeholder="Isi pesan..."
            ></textarea>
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
            <input
                id="contactEmail"
                type="email"
                placeholder="email@example.com"
            >
        </div>

        <div class="field">
            <label>Organization</label>
            <input id="contactOrg" placeholder="Nama organisasi">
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

        <small>Masukkan koordinat Google Maps.</small>
    `

};


// ==========================================
// TYPE SELECTION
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

            resetPreview();

            clearError();

            // Scroll menuju konfigurasi di mobile
            if (window.innerWidth <= 700) {

                const form = $("fields");

                if (form) {

                    setTimeout(() => {

                        form.scrollIntoView({
                            behavior: "smooth",
                            block: "center"
                        });

                    }, 100);

                }

            }

        });

    });

}


// ==========================================
// DYNAMIC FIELDS
// ==========================================

function initializeFields() {

    const container = $("fields");

    if (!container) {
        console.error("Fields container not found.");
        return;
    }

    container.innerHTML =
        typeFields[currentType] || typeFields.url;

}


// ==========================================
// PREVIEW RESET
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

    const download = $("downloadBtn");
    const copy = $("copyBtn");

    if (download) download.disabled = true;
    if (copy) copy.disabled = true;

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

    if (error) {
        error.textContent = message;
    }

}

function clearError() {

    const error = $("errorMsg");

    if (error) {
        error.textContent = "";
    }

}


// ==========================================
// ESCAPE WIFI DATA
// ==========================================

function escapeWifi(value) {

    return value.replace(/([\\;,:"])/g, "\\$1");

}


// ==========================================
// GET QR DATA
// ==========================================

function getQRData() {

    switch (currentType) {

        // WEBSITE
        case "url": {

            const value = $("urlInput")?.value.trim();

            if (!value) {
                throw new Error("Masukkan URL website terlebih dahulu.");
            }

            let parsed;

            try {

                parsed = new URL(value);

            } catch {

                throw new Error("URL tidak valid. Contoh: https://google.com");

            }

            if (!["http:", "https:"].includes(parsed.protocol)) {

                throw new Error("URL harus menggunakan HTTP atau HTTPS.");

            }

            return value;

        }


        // TEXT
        case "text": {

            const value = $("textInput")?.value.trim();

            if (!value) {
                throw new Error("Masukkan teks terlebih dahulu.");
            }

            return value;

        }


        // WIFI
        case "wifi": {

            const name = $("wifiName")?.value.trim();
            const password = $("wifiPassword")?.value || "";
            const security = $("wifiSecurity")?.value || "WPA";

            if (!name) {
                throw new Error("Masukkan nama jaringan Wi-Fi.");
            }

            return `WIFI:T:${security};S:${escapeWifi(name)};P:${escapeWifi(password)};;`;

        }


        // EMAIL
        case "email": {

            const email = $("emailAddress")?.value.trim();

            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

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

            const phone = $("phoneNumber")?.value.trim();

            if (!phone) {
                throw new Error("Masukkan nomor telepon.");
            }

            return `tel:${phone}`;

        }


        // SMS
        case "sms": {

            const phone = $("smsNumber")?.value.trim();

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

            const name = $("contactName")?.value.trim();
            const phone = $("contactPhone")?.value.trim();
            const email = $("contactEmail")?.value.trim();
            const org = $("contactOrg")?.value.trim();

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
// GENERATOR INITIALIZATION
// ==========================================

function initializeGenerator() {

    const generate = $("generateBtn");
    const download = $("downloadBtn");
    const copy = $("copyBtn");

    if (generate) {

        generate.addEventListener("click", generateQR);

    }

    if (download) {

        download.addEventListener("click", downloadQR);

    }

    if (copy) {

        copy.addEventListener("click", copyQRData);

    }

}


// ==========================================
// GENERATE QR
// ==========================================

function generateQR() {

    try {

        clearError();

        if (typeof QRCode === "undefined") {

            throw new Error(
                "QR Library belum dimuat. Periksa koneksi internet."
            );

        }

        const data = getQRData();

        const container = $("qrcode");
        const placeholder = select(".qr-placeholder");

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

        container.innerHTML = "";
        container.style.display = "block";
        container.style.background = light;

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

            caption.textContent =
                currentType.toUpperCase() + " QR CODE";

        }

        if ($("downloadBtn")) {
            $("downloadBtn").disabled = false;
        }

        if ($("copyBtn")) {
            $("copyBtn").disabled = false;
        }

        // Scroll preview on mobile
        if (window.innerWidth <= 700) {

            setTimeout(() => {

                $("qrFrame")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            }, 200);

        }

    } catch (error) {

        showError(error.message);

        console.error("QR Generation Error:", error);

    }

}


// ==========================================
// DOWNLOAD PNG
// ==========================================

function downloadQR() {

    try {

        const container = $("qrcode");

        if (!container) return;

        const canvas = container.querySelector("canvas");
        const image = container.querySelector("img");

        let imageURL = "";

        if (canvas) {

            imageURL = canvas.toDataURL("image/png");

        } else if (image) {

            imageURL = image.src;

        }

        if (!imageURL) {

            throw new Error("QR code belum tersedia.");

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

        if (!navigator.clipboard) {

            throw new Error("Clipboard tidak didukung browser.");

        }

        await navigator.clipboard.writeText(generatedData);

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

    const observer = new IntersectionObserver(

        (entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.10,
            rootMargin: "0px 0px -40px 0px"
        }

    );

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