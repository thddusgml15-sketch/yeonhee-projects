/* =============================================================
   층 정보 파일 — 층을 추가하거나 고칠 때는 이 파일만 바꾸면 돼요.
   -------------------------------------------------------------
   ▶ 층 하나는 { ... } 덩어리 하나예요. 덩어리 사이에는 쉼표(,)를 꼭 넣어요.
   ▶ 순서는 "아래층 → 위층"이에요. (B1이 맨 위, 옥상 R이 맨 아래)
     새 층(예: 6층)은 옥상 R 덩어리 "바로 앞"에 넣으면 돼요.

   각 칸의 뜻
     label : 층 버튼과 큰 숫자에 쓰이는 글자 (예: "6", "B1", "R")
     title : 결과물 이름
     desc  : 짧은 설명 한 줄 (없으면 지워도 돼요)
     url   : "열기" 버튼 주소 (https:// 로 시작)
     soon  : true 로 적으면 "열기" 대신 "준비 중"이 보여요
     links : 링크를 여러 개 보여 주고 싶을 때 (B1 보고서처럼)
     image : 방에 보여 줄 그림 파일 (R층 QR코드처럼), imageAlt 에 그림 설명

   새 층 복사용 예시 ↓ (앞의 // 를 지우고 쓰세요)
   // { label: "6", title: "결과물 이름", desc: "짧은 설명", url: "https://..." },
   ============================================================= */

window.TOWER = {
  owner: "송연희",
  subtitle: "Projects, 2026",
  email: "thddusgml15@gmail.com", // 맨 위와 "전체 보기" 맨 아래에 보여요. 지우면 둘 다 사라져요
  startFloor: "1", // 처음 화면에서 엘리베이터가 서 있는 층

  floors: [
    {
      label: "B1",
      title: "보고서",
      desc: "노션 조사 보고서 7편",
      links: [
        { title: "로그인 + DB", url: "https://app.notion.com/p/44576b365772818597c6ce4693c20164" },
        { title: "업무 자동화 + AI 챗봇", url: "https://app.notion.com/p/44076b36577281478a41d6a4606be879" },
        { title: "API 만들기", url: "https://app.notion.com/p/43876b3657728179afb2e85c063b640b" },
        { title: "브라우저 미니게임", url: "https://app.notion.com/p/43076b365772819388b7fb665bfcdafc" },
        { title: "AI 영상 제작", url: "https://app.notion.com/p/42a76b36577281e48b71f5bb320eb0fa" },
        { title: "3D 웹사이트", url: "https://app.notion.com/p/42376b36577281fcb67af182109a3e64" },
        { title: "사이트 배포", url: "https://app.notion.com/p/41d76b3657728182b8e3deece07aff13" }
      ]
    },
    {
      label: "1",
      title: "대전 맛집 지도",
      desc: "지도와 방문자 후기",
      url: "https://daejeon-matjip.netlify.app"
    },
    {
      label: "2",
      title: "포트폴리오",
      desc: "개인 홈페이지",
      url: "https://songyeonhee-portfolio.vercel.app"
    },
    {
      label: "3",
      title: "다빈치코드",
      desc: "온라인 대전 게임",
      url: "https://thddusgml15-sketch.github.io/davinci-online/"
    },
    {
      label: "4",
      title: "1년 뒤 열리는 일기",
      desc: "달력 일기장",
      url: "https://time-capsule-diary.vercel.app/"
    },
    {
      label: "5",
      title: "AI 영상",
      desc: "유튜브 쇼츠",
      url: "https://www.youtube.com/shorts/1MlTcSA6LYo"
    },
    {
      label: "R",
      title: "QR코드",
      image: "qr.png", // https://yeonhee-projects.vercel.app/ 로 연결돼요
      imageAlt: "이 페이지(yeonhee-projects.vercel.app)로 연결되는 QR코드"
    }
  ]
};
