// ===== Năm ở footer =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Nav đổi nền khi cuộn =====
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== Menu trên điện thoại =====
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");

toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
});

links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", false);
        document.body.style.overflow = "";
    })
);

// ===== Hiệu ứng gõ chữ =====
const typing = document.querySelector(".typing");
const words = JSON.parse(typing.dataset.words);
let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
    const word = words[wordIndex];
    charIndex += deleting ? -1 : 1;
    typing.textContent = word.slice(0, charIndex);

    let delay = deleting ? 40 : 80;

    if (!deleting && charIndex === word.length) {
        delay = 1800;
        deleting = true;
    } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 400;
    }

    setTimeout(type, delay);
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typing.textContent = words[0];
} else {
    type();
}

// ===== Hiện dần khi cuộn tới =====
const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.15 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ===== Tô sáng mục menu đang xem =====
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

const sectionObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                navLinks.forEach((a) =>
                    a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
                );
            }
        });
    },
    { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach((s) => sectionObserver.observe(s));

// ===== Phát nhạc ở mục Sở thích (bấm để phát / bấm lại để dừng) =====
const audio = new Audio();
let currentSong = null;

function stopSong() {
    audio.pause();
    if (currentSong) currentSong.classList.remove("playing");
    currentSong = null;
}

document.querySelectorAll(".song").forEach((btn) => {
    btn.addEventListener("click", () => {
        if (btn.classList.contains("error")) return;

        if (currentSong === btn) {
            stopSong();
            return;
        }

        stopSong();
        audio.src = btn.dataset.src;
        currentSong = btn;
        btn.classList.add("playing");
        audio.play().catch((err) => {
            // Bấm sang bài khác quá nhanh -> bỏ qua, không phải lỗi
            if (err.name === "AbortError") return;
            btn.classList.remove("playing");
            btn.classList.add("error");
            btn.title = "Chưa có file nhạc";
            currentSong = null;
        });
    });
});

audio.addEventListener("ended", stopSong);
