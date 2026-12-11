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


// 눈 내리기
function snowAnimation() {
    const snow = document.getElementById("snow");
    const ctx = snow.getContext("2d");

    snow.width = window.innerWidth;
    snow.height = window.innerHeight;

    let flakes = [];

    // 눈송이 80개 생성
    for (let i = 0; i < 80; i++) {
        flakes.push({
            x: Math.random() * snow.width,
            y: Math.random() * snow.height,
            size: Math.random() * 3 + 1,
            speed: Math.random() * 2 + 1
        });
    }

    function draw() {
    ctx.clearRect(0, 0, snow.width, snow.height);
    // 테마에 따른 눈송이 테두리 색상
    if (document.getElementById("theme-red").disabled == false) {
        ctx.strokeStyle = "#ff3d52"; // 빨간색 테마
    }
    else {
        ctx.strokeStyle = "#b8cfe8"; // 파란색 테마
    }
    ctx.lineWidth = 1.5;
    for (let i = 0; i < flakes.length; i++) {
        let f = flakes[i];
        // 눈송이 그리기
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);

        ctx.fillStyle = "white";
        ctx.fill();
        ctx.stroke();
        // 눈송이 이동
        f.y += f.speed;
        // 화면 아래로 내려가면 위에서 다시 시작
        if (f.y > snow.height) {
            f.y = 0;
            f.x = Math.random() * snow.width;
        }
    }
    requestAnimationFrame(draw);
}
    draw();
}

snowAnimation();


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
