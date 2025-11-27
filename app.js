// 페이지 로드가 끝난 뒤에 실행
document.addEventListener("DOMContentLoaded", () => {
  // ============================
  // 1. 지도열기 버튼 기능
  // ============================
  const mapButtons = document.querySelectorAll(".card__btn--map");

  mapButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const url = button.dataset.mapUrl; // data-map-url 값 읽기

      if (!url) return;

      // 새 탭으로 지도 열기
      window.open(url, "_blank", "noopener,noreferrer");
    });
  });

  // ============================
  // 2. 방명록 (localStorage + 시간/닉네임)
  // ============================
  const STORAGE_KEY = "matchaGuestbook";

  const guestNameInput = document.getElementById("guestName");
  const guestTextInput = document.getElementById("guestInput");
  const guestSubmitBtn = document.getElementById("guestSubmit");
  const guestListEl = document.getElementById("guestList");

  // 방명록 요소가 실제로 있을 때만 동작하게 (에러 방지)
  if (guestNameInput && guestTextInput && guestSubmitBtn && guestListEl) {
    let guestEntries = [];

    // ---- 저장된 데이터 불러오기 ----
    function loadGuestbook() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          guestEntries = JSON.parse(saved);
          guestEntries.forEach(renderGuestEntry);
        }
      } catch (error) {
        console.error("방명록 불러오기 오류:", error);
      }
    }

    // ---- 한 개 항목 화면에 그리기 ----
    function renderGuestEntry(entry) {
      const li = document.createElement("li");
      li.className = "guest-form__item";

      li.innerHTML = `
        <div class="guest-form__meta">
          <span class="guest-form__name">${entry.name}</span>
          <span class="guest-form__time">${entry.time}</span>
        </div>
        <p class="guest-form__text">${entry.text}</p>
      `;

      guestListEl.appendChild(li);
    }

    // ---- 새 항목 추가 + localStorage 저장 ----
    function addGuestEntry() {
      const name = guestNameInput.value.trim() || "익명 말차러버";
      const text = guestTextInput.value.trim();

      if (!text) {
        alert("방명록 내용을 입력해 주세요!");
        return;
      }

      // 시간 문자열 만들기 (예: 25.11.26 13:45)
      const now = new Date();
      const timeString = now
        .toLocaleString("ko-KR", {
          year: "2-digit",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        })
        .replace(",", "");

      const newEntry = {
        name,
        text,
        time: timeString,
      };

      guestEntries.push(newEntry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guestEntries));

      renderGuestEntry(newEntry);

      // 내용만 비워주고, 닉네임은 그대로 둠
      guestTextInput.value = "";
    }

    // ---- 이벤트 연결 ----
    guestSubmitBtn.addEventListener("click", addGuestEntry);

    // Ctrl+Enter(또는 Cmd+Enter)로도 등록 가능
    guestTextInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        addGuestEntry();
      }
    });

    // 처음 로드할 때 기존 방명록 내용 보여주기
    loadGuestbook();
  }
});
// 페이지 로드 후 2초 뒤 header 설명 보이기
setTimeout(() => {
  const desc = document.querySelector(".header__desc");
  if (desc) desc.classList.add("show");
}, 1500);
// 방명록 옆 사진 3초마다 자동으로 바꾸기 + 멈추기 버튼
document.addEventListener("DOMContentLoaded", function () {
  const guestImage = document.getElementById("guestImage");
  const stopBtn = document.getElementById("stopGuestImage");

  if (!guestImage) return;

  let isFlipped = false;

  // 3초마다 자동으로 이미지 뒤집기
  let flipInterval = setInterval(() => {
    isFlipped = !isFlipped;
    guestImage.classList.toggle("is-flipped", isFlipped);
  }, 3000); // 3000ms = 3초

  // 멈춤 버튼 클릭 시 자동 반복 정지
  if (stopBtn) {
    stopBtn.addEventListener("click", () => {
      if (flipInterval) {
        clearInterval(flipInterval);
        flipInterval = null; // 한 번 멈춘 뒤에는 다시 안 돌도록
      }
    });
  }
});

// ============================
// 외부 JSON 데이터 가져오기 (fetch + async/await)
// ============================
document.addEventListener("DOMContentLoaded", () => {
  const apiContainer = document.getElementById("apiCards");
  const apiError = document.getElementById("apiError");

  // 해당 섹션이 없으면 그냥 종료
  if (!apiContainer) return;

  async function loadApiData() {
    try {
      // 이전 에러메시지 비우기
      if (apiError) apiError.textContent = "";

      // D1: fetch()로 외부 JSON 가져오기
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts?_limit=3"
      ); // 예시용 Mock API

      // 응답 코드 체크
      if (!response.ok) {
        throw new Error("서버 응답이 올바르지 않습니다.");
      }

      // D3: JSON -> JS 객체로 변환
      const data = await response.json();

      // 기존 내용 비우기
      apiContainer.innerHTML = "";

      // D4: DOM 생성해서 화면에 표시
      data.forEach((item) => {
        const article = document.createElement("article");
        article.className = "card card--api";

        article.innerHTML = `
          <div class="card__content">
            <h3 class="card__title">${item.title}</h3>
            <p class="card__text">${item.body}</p>
          </div>
        `;

        apiContainer.appendChild(article);
      });
    } catch (error) {
      // D5: 오류 처리 + 사용자 안내
      console.error("API 로드 에러:", error);
      if (apiError) {
        apiError.textContent =
          "외부 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
      }
    }
  }

  // D2: async/await 함수 호출
  loadApiData();
});

// ============================
// 다크 모드 토글
// ============================
document.addEventListener("DOMContentLoaded", () => {
  const modeToggle = document.getElementById("modeToggle");
  if (!modeToggle) return;

  modeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });
});
