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

// ===== Avatar xoay vòng 3D =====
// Các ảnh dựng đứng, xếp đều trên một vòng tròn nằm ngang (mặt phẳng Oxz) và quay quanh trục Oy.
// Cứ 5 giây vòng quay một nấc: ảnh phía trước trôi sang trái, ảnh bên phải tiến ra trước làm avatar chính.
// Có thể cầm chuột (hoặc vuốt) kéo sang trái/phải để quay vòng theo tay.
const avatars = [...document.querySelectorAll(".avatar-stage .avatar")];

if (avatars.length > 1) {
    const stage = avatars[0].parentElement;
    const step = 360 / avatars.length;
    const mainAlt = avatars[0].alt;
    const AUTO_DELAY = 5000;

    // Ảnh 1 ở phía trước (0°), ảnh 2 ở bên phải (+step), ảnh 3, 4... tiếp tục vòng ra phía sau
    const items = avatars.map((img, i) => ({ img, angle: i * step }));
    let dragOffset = 0; // góc lệch thêm trong lúc đang kéo

    function render() {
        // Ảnh gần phía trước nhất (cos lớn nhất) là avatar chính
        let main = null;
        let best = -2;
        items.forEach((it) => {
            const c = Math.cos(((it.angle + dragOffset) * Math.PI) / 180);
            it.cos = c;
            if (c > best) { best = c; main = it; }
        });
        items.forEach((it) => {
            const isMain = it === main;
            const front = ((1 + it.cos) / 2) ** 6; // 1 ở phía trước, giảm nhanh khi lệch ra
            const depth = (1 - it.cos) / 2;        // 0 ở phía trước, 1 ở sau cùng
            it.img.classList.toggle("is-main", isMain);
            it.img.alt = isMain ? mainAlt : "";
            it.img.style.setProperty("--a", `${it.angle + dragOffset}deg`);
            it.img.style.zIndex = Math.round(100 * it.cos) + 100;
            it.img.style.opacity = (0.3 + 0.7 * front - 0.1 * depth).toFixed(3);
            const blur = (1 - front) * 3 + depth * 1.5;
            it.img.style.filter = blur < 0.05 ? "none" : `blur(${blur.toFixed(2)}px) grayscale(${(0.3 * (1 - front)).toFixed(2)})`;
        });
    }

    function rotate(steps) {
        items.forEach((it) => (it.angle -= steps * step));
        render();
    }

    // Tự động quay; đếm lại từ đầu sau mỗi lần người dùng kéo
    let timer;
    function restartAuto() {
        clearInterval(timer);
        timer = setInterval(() => {
            if (!document.hidden && !dragging) rotate(1);
        }, AUTO_DELAY);
    }

    // ----- Kéo bằng chuột / vuốt -----
    let dragging = false;
    let startX = 0;
    let pointerId = null;
    // Kéo được nửa bề rộng ảnh thì quay một nấc
    const degPerPx = () => step / (stage.clientWidth * 0.5);

    stage.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        dragging = true;
        pointerId = e.pointerId;
        startX = e.clientX;
        try { stage.setPointerCapture(pointerId); } catch {}
        stage.classList.add("dragging", "no-anim");
    });

    stage.addEventListener("pointermove", (e) => {
        if (!dragging || e.pointerId !== pointerId) return;
        dragOffset = (e.clientX - startX) * degPerPx();
        render();
    });

    function endDrag(e) {
        if (!dragging || e.pointerId !== pointerId) return;
        dragging = false;
        stage.classList.remove("dragging", "no-anim");
        // Trượt vào ảnh gần phía trước nhất
        items.forEach((it) => (it.angle += dragOffset));
        dragOffset = 0;
        items.forEach((it) => (it.angle = Math.round(it.angle / step) * step));
        render();
        restartAuto();
    }
    stage.addEventListener("dragstart", (e) => e.preventDefault());
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    // Lần đầu đặt vị trí ngay, không chạy hiệu ứng
    stage.classList.add("no-anim");
    render();
    stage.offsetWidth; // ép trình duyệt áp vị trí trước khi bật lại transition
    stage.classList.remove("no-anim");
    restartAuto();
}
