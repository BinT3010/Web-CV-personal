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

// ===== Avatar xoay vòng =====
// Các ảnh phụ xếp đều trên một vòng tròn quanh ảnh chính.
// Cứ 5 giây cả vòng quay ngược chiều kim đồng hồ một nấc (phía trên chạy từ phải sang trái):
// ảnh ở vị trí bên phải bay sang trái vào làm ảnh chính, ảnh chính cũ ra nằm lại trên vòng.
const avatars = [...document.querySelectorAll(".avatar-stage .avatar")];

if (avatars.length > 1) {
    const RADIUS = 72;  // khoảng cách tới tâm, % kích thước ảnh
    const SCALE = 0.27; // kích thước ảnh phụ so với ảnh chính
    const step = 360 / (avatars.length - 1);
    const mainAlt = avatars[0].alt;

    // Thứ tự: ảnh 1 ở giữa, ảnh 2 ở bên phải (vào giữa kế tiếp), ảnh 3, 4... theo chiều kim đồng hồ
    const state = avatars.map((img, i) => ({ img, angle: i === 0 ? 0 : (i - 1) * step }));
    let main = state[0];

    function render() {
        state.forEach((it) => {
            const isMain = it === main;
            it.img.classList.toggle("is-main", isMain);
            it.img.alt = isMain ? mainAlt : "";
            it.img.style.setProperty("--a", `${it.angle}deg`);
            it.img.style.setProperty("--r", isMain ? "0%" : `${RADIUS}%`);
            it.img.style.setProperty("--s", isMain ? 1 : SCALE);
        });
    }

    function rotate() {
        // Ảnh đang ở bên phải (góc 0°) sẽ vào giữa
        const incoming = state.find((it) => it !== main && Math.round(it.angle / step) * step % 360 === 0);
        state.forEach((it) => {
            if (it !== incoming) it.angle -= step;
        });
        main = incoming;
        render();
    }

    // Lần đầu đặt vị trí ngay, không chạy hiệu ứng bay
    const stage = avatars[0].parentElement;
    stage.classList.add("no-anim");
    render();
    stage.offsetWidth; // ép trình duyệt áp vị trí trước khi bật lại transition
    stage.classList.remove("no-anim");
    setInterval(() => {
        if (!document.hidden) rotate();
    }, 5000);
}
