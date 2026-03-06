(function () {
  const TOTAL_CASES = 5;
  const DURATION = 15;
  const el = (id) => document.getElementById(id);

  const screens = {
    start: el("screen-start"),
    game: el("screen-game"),
    result: el("screen-result"),
    finish: el("screen-finish"),
  };

  const ui = {
    score: el("score"),
    streak: el("streak"),
    timer: el("timer"),
    caseCounter: el("case-counter"),
    progressFill: el("progress-fill"),
    riskBadge: el("risk-badge"),
    categoryChip: el("category-chip"),
    portrait: el("portrait"),
    roleBadge: el("role-badge"),
    characterName: el("character-name"),
    characterRole: el("character-role"),
    interviewText: el("interview-text"),
    caseTitle: el("case-title"),
    caseFileNo: el("case-file-no"),
    requestText: el("request-text"),
    docsList: el("docs-list"),
    resultBanner: el("result-banner"),
    resultAnswer: el("result-answer"),
    resultPicked: el("result-picked"),
    resultReason: el("result-reason"),
    resultHint: el("result-hint"),
    finalScore: el("final-score"),
    finalCorrect: el("final-correct"),
    finalAccuracy: el("final-accuracy"),
    summaryList: el("summary-list"),
  };

  const startBtn = el("start-btn");
  const nextBtn = el("next-btn");
  const restartBtn = el("restart-btn");
  const choiceButtons = Array.from(document.querySelectorAll("[data-choice]"));

  let deck = [];
  let index = 0;
  let score = 0;
  let streak = 0;
  let timer = DURATION;
  let current = null;
  let timerId = null;
  let history = [];

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function switchScreen(name) {
    Object.values(screens).forEach((screen) => screen.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function labelOf(value) {
    if (value === "approve") return "승인";
    if (value === "review") return "보류 / 추가확인";
    if (value === "reject") return "반려";
    return value;
  }

  function riskLabel(risk) {
    return risk === "high" ? "고위험" : risk === "mid" ? "주의" : "기본 절차";
  }

  function updateTopStats() {
    ui.score.textContent = score;
    ui.streak.textContent = streak;
    ui.timer.textContent = timer;
  }

  function scoreDelta(answer, picked, remain) {
    const base = answer === picked ? 100 : -40;
    const speed = answer === picked ? Math.max(0, remain * 3) : 0;
    return base + speed;
  }

  function renderCase() {
    current = deck[index];
    ui.caseCounter.textContent = `CASE ${index + 1} / ${deck.length}`;
    ui.progressFill.style.width = `${((index) / deck.length) * 100}%`;
    ui.riskBadge.className = `risk risk-${current.risk}`;
    ui.riskBadge.textContent = riskLabel(current.risk);
    ui.categoryChip.textContent = current.category;
    ui.characterName.textContent = current.character;
    ui.characterRole.textContent = current.role;
    ui.roleBadge.textContent = current.role.includes("협력사") ? "PARTNER" : "EMPLOYEE";
    ui.interviewText.textContent = current.interview;
    ui.caseTitle.textContent = current.title;
    ui.caseFileNo.textContent = current.fileNo;
    ui.requestText.textContent = current.request;
    ui.docsList.innerHTML = current.docs.map((doc) => `<div class="doc-item">${doc}</div>`).join("");

    ui.portrait.className = `portrait risk-${current.risk} ${current.role.includes("협력사") ? "partner" : "employee"}`;
    const hasGlasses = (current.portraitType || "").includes("glasses");
    document.querySelectorAll(".glasses").forEach((g) => {
      g.style.display = hasGlasses ? "block" : "none";
    });

    timer = DURATION;
    updateTopStats();
    startTimer();
  }

  function startTimer() {
    clearInterval(timerId);
    timerId = setInterval(() => {
      timer -= 1;
      updateTopStats();
      if (timer <= 0) {
        clearInterval(timerId);
        handleChoice("review", true);
      }
    }, 1000);
  }

  function handleChoice(choice, auto = false) {
    clearInterval(timerId);
    const picked = auto ? "review" : choice;
    const correct = picked === current.answer;
    const delta = scoreDelta(current.answer, picked, timer);
    score += delta;
    streak = correct ? streak + 1 : 0;
    updateTopStats();

    history.push({
      title: current.title,
      category: current.category,
      picked,
      answer: current.answer,
      correct,
    });

    ui.resultBanner.className = `result-banner ${correct ? "ok" : "no"}`;
    ui.resultBanner.textContent = correct ? "판정 적중" : "판정 재검토 필요";
    ui.resultAnswer.textContent = `정답: ${labelOf(current.answer)}`;
    ui.resultPicked.textContent = labelOf(picked);
    ui.resultReason.textContent = current.reason;
    ui.resultHint.textContent = current.hint;
    nextBtn.textContent = index + 1 >= deck.length ? "결과 보기" : "다음 사건으로";
    switchScreen("result");
  }

  function nextCase() {
    index += 1;
    if (index >= deck.length) {
      finishGame();
      return;
    }
    renderCase();
    switchScreen("game");
  }

  function finishGame() {
    const correctCount = history.filter((item) => item.correct).length;
    ui.finalScore.textContent = score;
    ui.finalCorrect.textContent = `${correctCount} / ${history.length}`;
    ui.finalAccuracy.textContent = `${Math.round((correctCount / history.length) * 100)}%`;
    ui.summaryList.innerHTML = history.map((item) => `
      <div class="summary-item">
        <div class="left">
          <strong>${item.title}</strong>
          <span>${item.category}</span>
        </div>
        <div class="tag-row">
          <span class="small-tag">내 선택: ${labelOf(item.picked)}</span>
          <span class="small-tag">정답: ${labelOf(item.answer)}</span>
          <span class="small-tag ${item.correct ? "ok" : "no"}">${item.correct ? "정답" : "오답"}</span>
        </div>
      </div>
    `).join("");
    switchScreen("finish");
  }

  function startGame() {
    deck = shuffle(window.GAME_CASES).slice(0, TOTAL_CASES);
    index = 0;
    score = 0;
    streak = 0;
    history = [];
    updateTopStats();
    renderCase();
    switchScreen("game");
  }

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  nextBtn.addEventListener("click", nextCase);
  choiceButtons.forEach((btn) => btn.addEventListener("click", () => handleChoice(btn.dataset.choice)));
})();
