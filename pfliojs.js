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



const WORKS = [1, 2, 3, 4, 5, 6];
const PER_PAGE = 3;
let page = 0;
let zoom = 1;

const gallery = $("#gallery");
const lightbox = $("#lightbox");
const lbArt = $("#lb-art");

function imgPath(n) {
    return "assets/images/work/" + n + ".png";
}

// 이미지 불러오기
function applyImage(el, n) {
    let path = imgPath(n);

    $("<img>").on("load", function() {
        $(el).css("background-image", "url('" + path + "')")
             .addClass("has-img");
    }).attr("src", path);
}

// 갤러리 출력
function renderGallery() {
    gallery.empty();

    for (let i = 0; i < PER_PAGE; i++) {
        let n = WORKS[page * PER_PAGE + i];

        let art = $("<button>")
            .addClass("art")
            .html("<span>이미지 " + n + "</span>");

        applyImage(art, n);
        gallery.append(art);
    }
}

// 이미지 클릭
gallery.on("click", ".art", function() {
    let i = gallery.children().index(this);
    let n = WORKS[page * PER_PAGE + i];
    openLightbox(n);
});

// 이미지 전체 보기
function openLightbox(n) {
    lbArt.removeClass("has-img")
         .css("background-image", "none")
         .html("<span>이미지 " + n + "</span>");

    applyImage(lbArt, n);
    setZoom(1);
    lightbox.addClass("open");
}

// 확대 / 축소
function setZoom(value) {
    zoom = Math.max(1, Math.min(4, value));
    lbArt.css("--zoom", zoom);
}

lightbox.on("wheel", function(e) {
    e.preventDefault();
    setZoom(zoom * (e.originalEvent.deltaY < 0 ? 1.1 : 1 / 1.1));
});

// 더블클릭하면 원래 크기
lbArt.on("dblclick", function() {
    setZoom(1);
});

// 이미지 닫기
function closeLightbox() {
    lightbox.removeClass("open");
    setZoom(1);
}

lightbox.on("click", function(e) {
    if (e.target === this) closeLightbox();
});

$(document).on("keydown", function(e) {
    if (e.key === "Escape") closeLightbox();
});

// 페이지 이동
function movePage(step) {
    page = (page + step + 2) % 2;
    renderGallery();
}

$("#prev").on("click", function() {
    movePage(-1);
});

$("#next").on("click", function() {
    movePage(1);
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
