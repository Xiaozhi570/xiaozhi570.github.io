
// Supabase 연결
const SUPABASE_URL = "https://vmmrqxvvzqylhefisggl.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_02StJHnyHl-UmibXIi44zw__RzxGdf2";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


// 방명록 창 열기 / 닫기
const modal = document.getElementById("guestbook-modal");

document.getElementById("icon-guestbook").addEventListener("click", function() {
    modal.classList.add("open");
    resizeCanvas();       // 창이 열린 뒤 그림판 크기 설정
    loadGuestbook();
});

document.getElementById("guestbook-close").addEventListener("click", function() {
    modal.classList.remove("open");
});


// 그림판 설정
const canvas = document.getElementById("drawing-canvas");
const ctx = canvas.getContext("2d");

let drawing = false;
let hasDrawing = false;


// 그림판 크기 설정
function resizeCanvas() {
    let rect = canvas.getBoundingClientRect();
    let dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#000";
}

resizeCanvas();


// 마우스와 터치 위치 계산
function getPosition(e) {
    let rect = canvas.getBoundingClientRect();

    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}


// 그림 그리기 시작
canvas.addEventListener("pointerdown", function(e) {
    drawing = true;
    hasDrawing = true;

    canvas.setPointerCapture(e.pointerId);

    let p = getPosition(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
});


// 그림 그리기
canvas.addEventListener("pointermove", function(e) {
    if (!drawing) return;

    let p = getPosition(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
});


// 그림 그리기 종료
canvas.addEventListener("pointerup", function() {
    drawing = false;
});

canvas.addEventListener("pointercancel", function() {
    drawing = false;
});


// 방명록 저장
document.getElementById("guestbook-save").addEventListener("click", async function() {

    let name = document.getElementById("guestbook-name").value.trim();

    if (name == "") {
        alert("이름을 입력해주세요.");
        return;
    }

    if (!hasDrawing) {
        alert("그림을 그려주세요.");
        return;
    }

    let blob = await new Promise(function(resolve) {
        canvas.toBlob(resolve, "image/png");
    });

    if (!blob) {
        alert("그림을 저장할 수 없습니다.");
        return;
    }

    let fileName = Date.now() + ".png";

    // Storage에 그림 업로드
    let upload = await db.storage
        .from("guestbook")
        .upload(fileName, blob, {
            contentType: "image/png"
        });

    if (upload.error) {
        alert("그림 업로드에 실패했습니다.");
        console.log(upload.error);
        return;
    }

    // 그림 주소 가져오기
    let result = db.storage
        .from("guestbook")
        .getPublicUrl(fileName);

    let imageUrl = result.data.publicUrl;

    // 데이터베이스에 이름과 그림 주소 저장
    let save = await db
        .from("guestbook_entries")
        .insert({
            nickname: name,
            image_url: imageUrl
        });

    if (save.error) {
        alert("방명록 등록에 실패했습니다.");
        console.log(save.error);
        return;
    }

    alert("방명록이 등록되었습니다.");

    // 그림판 초기화
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById("guestbook-name").value = "";
    hasDrawing = false;

    loadGuestbook();
});


// 등록된 방명록 불러오기
async function loadGuestbook() {

    let result = await db
        .from("guestbook_entries")
        .select("*")
        .order("created_at", { ascending: false });

    if (result.error) {
        console.log(result.error);
        return;
    }

    let list = document.getElementById("guestbook-list");
    list.innerHTML = "";

    result.data.forEach(function(item) {

        let div = document.createElement("div");
        div.className = "guestbook-item";

        let name = document.createElement("p");
        name.textContent = item.nickname;

        let img = document.createElement("img");
        img.src = item.image_url;
        img.alt = "방명록 그림";

        div.appendChild(name);
        div.appendChild(img);

        list.appendChild(div);
    });
}
