// 화면 크기에 맞게 비율 계산 (시안 가로 375px 기준)
function setScale() {
    let d = Math.min(document.documentElement.clientWidth / 375, window.innerHeight / 340);
    document.documentElement.style.setProperty("--d", d + "px");
}
setScale();
window.addEventListener("resize", setScale);


// Work 화면 전환
const frame = document.querySelector(".work-frame");
const views = document.querySelectorAll(".view");

function showView(name) {
    views.forEach(function(v) {
        v.classList.toggle("active", v.dataset.view == name);
    });
    // 메인 화면에서는 BACK 버튼 숨김
    frame.classList.toggle("sub-open", name != "main");
}

document.getElementById("go-anime").addEventListener("click", function() { showView("anime"); });
document.getElementById("go-prog").addEventListener("click", function() { showView("prog"); });
document.getElementById("back").addEventListener("click", function() { showView("main"); });


// 갤러리 (이미지 1~3 / 4~6 번갈아 보기)
const WORKS = [1, 2, 3, 4, 5, 6];
const PER_PAGE = 3;
const PAGES = WORKS.length / PER_PAGE;
let page = 0;

const gallery = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");
const lbArt = document.getElementById("lb-art");

function imgPath(n) {
    return "assets/images/work/" + n + ".png";
}

// 이미지 파일이 있으면 배경으로 채우기
function applyImage(el, n) {
    let probe = new Image();
    probe.onload = function() {
        el.style.backgroundImage = "url(" + imgPath(n) + ")";
        el.classList.add("has-img");
    };
    probe.src = imgPath(n);
}

function renderGallery() {
    gallery.innerHTML = "";
    for (let i = 0; i < PER_PAGE; i++) {
        let n = WORKS[page * PER_PAGE + i];
        let art = document.createElement("button");
        art.type = "button";
        art.className = "art";
        art.innerHTML = "<span>이미지 " + n + "</span>";
        applyImage(art, n);
        art.addEventListener("click", function() { openLightbox(n); });
        gallery.appendChild(art);
    }
}

function movePage(step) {
    gallery.classList.add("fade");
    setTimeout(function() {
        page = (page + step + PAGES) % PAGES;   // 끝에서 처음으로
        renderGallery();
        gallery.classList.remove("fade");
    }, 250);
}
document.getElementById("prev").addEventListener("click", function() { movePage(-1); });
document.getElementById("next").addEventListener("click", function() { movePage(1); });


// 이미지 확대 보기
function openLightbox(n) {
    lbArt.className = "lb-art";
    lbArt.style.backgroundImage = "";
    lbArt.innerHTML = "<span>이미지 " + n + "</span>";
    applyImage(lbArt, n);
    setZoom(1);
    lightbox.classList.add("open");
}

function closeLightbox() {
    lightbox.classList.remove("open");
    setZoom(1);
}

// 마우스 휠로 확대 / 축소
let zoom = 1;
const ZOOM_MIN = 1;
const ZOOM_MAX = 4;

function setZoom(z) {
    zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
    lbArt.style.setProperty("--zoom", zoom);
}

lightbox.addEventListener("wheel", function(event) {
    event.preventDefault();   // 기본 스크롤 제거
    if (event.deltaY < 0) {
        setZoom(zoom * 1.1);
    } else {
        setZoom(zoom / 1.1);
    }
}, { passive: false });

// 더블클릭하면 원래 크기로
lbArt.addEventListener("dblclick", function() { setZoom(1); });

// 어두운 바깥 부분을 누르거나 Esc를 누르면 닫기
lightbox.addEventListener("click", function(e) {
    if (e.target == lightbox) {
        closeLightbox();
    }
});
document.addEventListener("keydown", function(e) {
    if (e.key == "Escape") {
        closeLightbox();
    }
});

renderGallery();
showView("main");


// Contact 정보 표시와 복사
const infoDiscord = document.getElementById("info-discord");
const infoMail = document.getElementById("info-mail");

function toggleInfo(target, other) {
    other.classList.remove("show");
    target.classList.toggle("show");
}
document.getElementById("icon-discord").addEventListener("click", function() { toggleInfo(infoDiscord, infoMail); });
document.getElementById("icon-mail").addEventListener("click", function() { toggleInfo(infoMail, infoDiscord); });

document.querySelectorAll(".copy-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
        let text = btn.dataset.copy;

        function done() {
            btn.textContent = "복사됨!";
            btn.classList.add("done");
            setTimeout(function() {
                btn.textContent = "복사";
                btn.classList.remove("done");
            }, 1200);
        }

        // clipboard를 쓸 수 없을 때(file:// 등) 대신 사용
        function fallback() {
            let t = document.createElement("textarea");
            t.value = text;
            document.body.appendChild(t);
            t.select();
            document.execCommand("copy");
            document.body.removeChild(t);
            done();
        }

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done).catch(fallback);
        } else {
            fallback();
        }
    });
});


// 눈 내리기 (사이트 양옆 빈 공간과 첫 화면에만 보임)
const snow = document.getElementById("snow");
const ctx = snow.getContext("2d");
const pageEl = document.getElementById("page");
const heroEl = document.getElementById("hero");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let W = 0;
let H = 0;
let flakes = [];
let raf = null;
let time = 0;
let snowLine = "#b8cfe8";

// 테마가 바뀌면 눈 테두리색도 바뀜
function readSnowLine() {
    let v = getComputedStyle(document.documentElement).getPropertyValue("--snow-line").trim();
    if (v) {
        snowLine = v;
    }
}

function makeFlake(randomY) {
    let r = 1.6 + Math.random() * 3.4;   // 눈송이 크기
    return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -r * 2,
        r: r,
        vy: 0.25 + r * 0.14,                  // 큰 눈일수록 조금 빠르게
        sway: 6 + Math.random() * 14,         // 좌우 흔들림 폭
        speed: 0.4 + Math.random() * 0.9,     // 흔들림 속도
        phase: Math.random() * Math.PI * 2,
        alpha: 0.65 + Math.random() * 0.35
    };
}

function resizeSnow() {
    let dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    snow.width = W * dpr;
    snow.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let count = Math.min(140, Math.round(W * H / 9000));   // 화면이 클수록 더 많이
    while (flakes.length < count) {
        flakes.push(makeFlake(true));
    }
    flakes.length = count;
    if (reduce) {
        drawSnow();
    }
}

function drawSnow() {
    ctx.clearRect(0, 0, W, H);

    // 눈이 보이는 곳 = 사이트 양옆 빈 공간 + 첫 화면 영역
    let pr = pageEl.getBoundingClientRect();
    let hr = heroEl.getBoundingClientRect();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, Math.max(0, pr.left), H);
    ctx.rect(pr.right, 0, Math.max(0, W - pr.right), H);
    ctx.rect(pr.left, hr.top, pr.width, hr.height);
    ctx.clip();

    ctx.lineWidth = 1;
    for (let i = 0; i < flakes.length; i++) {
        let f = flakes[i];
        let x = f.x + Math.sin(time * f.speed * 0.02 + f.phase) * f.sway;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.strokeStyle = snowLine;
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function moveSnow() {
    time++;
    if (time % 20 == 0) {
        readSnowLine();
    }
    for (let i = 0; i < flakes.length; i++) {
        let f = flakes[i];
        f.y += f.vy;
        if (f.y - f.r > H) {
            flakes[i] = makeFlake(false);   // 바닥에 닿으면 위에서 다시
        }
    }
    drawSnow();
    raf = requestAnimationFrame(moveSnow);
}

window.addEventListener("resize", resizeSnow);

// 다른 탭을 보고 있으면 멈춤
document.addEventListener("visibilitychange", function() {
    if (reduce) {
        return;
    }
    if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = null;
    } else if (!raf) {
        raf = requestAnimationFrame(moveSnow);
    }
});

readSnowLine();
resizeSnow();
if (!reduce) {
    raf = requestAnimationFrame(moveSnow);   // '동작 줄이기' 설정이면 멈춘 눈만 표시
}


// 테마 선택 (파란색 / 빨간색)
const redCss = document.getElementById("theme-red");
const themeButtons = document.querySelectorAll(".theme-btn");

function applyTheme(name) {
    redCss.disabled = (name != "red");   // 빨간 CSS 켜기 / 끄기
    themeButtons.forEach(function(b) {
        b.classList.toggle("active", b.dataset.theme == name);
    });
}


themeButtons.forEach(function(b) {
    b.addEventListener("click", function() {
        applyTheme(b.dataset.theme);
});
});
applyTheme("blue");
