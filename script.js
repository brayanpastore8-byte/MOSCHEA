let currentLanguage = 'it';
let prayerTimings = null;
let adhanEnabled = false;

const translations = {
    it: {
        nav_home: "Home",
        nav_about: "Chi Siamo",
        nav_location: "Dove Siamo",
        title: "Moschea di Settimo Torinese",
        countdown_suffix: "alla prossima preghiera",
        welcome_text: "Benvenuti nel portale ufficiale della Moschea di Settimo Torinese. Qui troverete gli orari delle preghiere sempre aggiornati secondo il calcolo Umm Al-Qura.",
        copyright: "© 2026 Moschea di Settimo Torinese. Tutti i diritti riservati.",
        next: "PROSSIMA",
        about_title: "La Nostra Comunità",
        about_p1: "Siamo una comunità piccola dove le persone musulmane di Settimo Torinese si riuniscono per pregare insieme o mangiare insieme.",
        about_quote: "Uniti nella Fede e nella Fratellanza",
        location_title: "Dove Trovarci",
        address_label: "Indirizzo:"
    },
    ar: {
        nav_home: "الرئيسية",
        nav_about: "من نحن",
        nav_location: "موقعنا",
        title: "مسجد سيتيمو تورينيزي",
        countdown_suffix: "حتى الصلاة القادمة",
        welcome_text: "مرحبًا بكم في البوابة الرسمية لمسجد سيتيمو تورينيزي. ستجد هنا مواقيت الصلاة المحدثة دائمًا وفقًا لحساب أم القرى.",
        copyright: "© 2026 مسجد سيتيمو تورينيزي. جميع الحقوق محفوظة.",
        next: "القادمة",
        about_title: "مجتمعنا",
        about_p1: "نحن مجتمع صغير حيث يجتمع المسلمون في سيتيمو تورينيزي للصلاة معاً أو تناول الطعام معاً.",
        about_quote: "متحدون في الإيمان والأخوة",
        location_title: "أين تجدنا",
        address_label: "العنوان:"
    },
    fr: {
        nav_home: "Accueil",
        nav_about: "À Propos",
        nav_location: "Localisation",
        title: "Mosquée de Settimo Torinese",
        countdown_suffix: "avant la prochaine prière",
        welcome_text: "Bienvenue sur le portail officiel de la Mosquée de Settimo Torinese. Vous trouverez ici les horaires de prière mis à jour selon le calcul Umm Al-Qura.",
        copyright: "© 2026 Mosquée de Settimo Torinese. Tous droits réservés.",
        next: "PROCHAINE",
        about_title: "Notre Communauté",
        about_p1: "Nous sommes une petite communauté où les musulmans de Settimo Torinese si réunissent pour prier ensemble ou manger ensemble.",
        about_quote: "Unis dans la Foi et la Fraternité",
        location_title: "Où nous trouver",
        address_label: "Adresse:"
    }
};

async function fetchPrayerTimes() {
    const lat = 45.1438;
    const lon = 7.7656;
    const method = 4; // Umm Al-Qura University, Makkah

    try {
        const response = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=${method}`);
        const data = await response.json();

        if (data.code === 200) {
            prayerTimings = data.data;
            updateUI();
            startCountdown();
        }
    } catch (error) {
        console.error("Errore nel recupero degli orari:", error);
    }
}

function setLanguage(lang) {
    currentLanguage = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    // Update active button
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.toLowerCase() === lang);
    });

    // Translate static elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.textContent = translations[lang][key];
    });

    if (prayerTimings) updateUI();
}

function updateUI() {
    const timings = prayerTimings.timings;
    const date = prayerTimings.date;

    // Update Date
    const dateEl = document.getElementById('date-today');
    if (dateEl) {
        dateEl.textContent = `${date.readable} - ${date.hijri.day} ${date.hijri.month.en} ${date.hijri.year} AH`;
    }

    const container = document.getElementById('prayer-container');
    if (!container) return;

    container.innerHTML = '';

    const importantPrayers = [
        { name: 'Fajr', key: 'Fajr', time: timings.Fajr },
        { name: 'Dhuhr', key: 'Dhuhr', time: timings.Dhuhr },
        { name: 'Asr', key: 'Asr', time: timings.Asr },
        { name: 'Maghrib', key: 'Maghrib', time: timings.Maghrib },
        { name: 'Isha', key: 'Isha', time: timings.Isha }
    ];

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    let nextIndex = getNextPrayerIndex(importantPrayers, currentTime);

    importantPrayers.forEach((p, index) => {
        const card = document.createElement('div');
        card.className = `prayer-card glass ${index === nextIndex ? 'active' : ''}`;

        // Simple translation for prayer names if Arabic
        let displayName = p.name;
        if (currentLanguage === 'ar') {
            const arNames = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
            displayName = arNames[p.key];
        }

        card.innerHTML = `
            <h3>${displayName}</h3>
            <div class="prayer-time">${p.time}</div>
        `;

        if (index === nextIndex) {
            const badge = document.createElement('div');
            badge.className = 'next-badge'; // We can add CSS for this later or keep current style
            // Note: The ::before in CSS handles the badge text for proximity
        }

        container.appendChild(card);
    });
}

function getNextPrayerIndex(prayers, currentMinutes) {
    for (let i = 0; i < prayers.length; i++) {
        const [h, m] = prayers[i].time.split(':').map(Number);
        if (h * 60 + m > currentMinutes) return i;
    }
    return 0; // Fajr tomorrow
}

function startCountdown() {
    setInterval(() => {
        if (!prayerTimings) return;

        const now = new Date();
        const currentTime = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

        const timings = prayerTimings.timings;
        const prayers = [
            { name: 'Fajr', time: timings.Fajr },
            { name: 'Dhuhr', time: timings.Dhuhr },
            { name: 'Asr', time: timings.Asr },
            { name: 'Maghrib', time: timings.Maghrib },
            { name: 'Isha', time: timings.Isha }
        ];

        let nextPrayer = null;
        for (let p of prayers) {
            const [h, m] = p.time.split(':').map(Number);
            const pTime = h * 3600 + m * 60;
            if (pTime > currentTime) {
                nextPrayer = pTime;
                break;
            }
        }

        // If all prayers passed, next is Fajr tomorrow
        if (!nextPrayer) {
            const [h, m] = prayers[0].time.split(':').map(Number);
            nextPrayer = (h * 3600 + m * 60) + (24 * 3600);
        }

        const diff = nextPrayer - currentTime;
        const hours = Math.floor(diff / 3600);
        const mins = Math.floor((diff % 3600) / 60);
        const secs = diff % 60;

        const timerEl = document.getElementById('countdown-timer');
        if (timerEl) {
            const hStr = hours.toString().padStart(2, '0');
            const mStr = mins.toString().padStart(2, '0');
            const sStr = secs.toString().padStart(2, '0');
            timerEl.textContent = `${hStr}:${mStr}:${sStr} ${translations[currentLanguage].countdown_suffix}`;

            // Auto-play Adhan if enabled and diff is 0
            if (diff === 0 && adhanEnabled) {
                playAdhan();
            }
        }
    }, 1000);
}

function playAdhan() {
    const audio = new Audio('https://www.islamcan.com/audio/adhan/azan1.mp3');
    audio.play();
}

// Audio Toggle Logic
document.getElementById('adhan-toggle')?.addEventListener('click', function () {
    adhanEnabled = !adhanEnabled;
    this.textContent = adhanEnabled ? '🔊' : '🔇';
    this.style.background = adhanEnabled ? 'var(--gold)' : '#4b5563';

    // Play a short sound to confirm if enabled
    if (adhanEnabled) {
        const audio = new Audio('https://www.islamcan.com/audio/adhan/azan1.mp3');
        audio.volume = 0.2;
        audio.play().then(() => audio.pause()); // Just to request permission
    }
});

// Initial Call
fetchPrayerTimes();
