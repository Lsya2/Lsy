/**
 * 회로이론 학습 보조 웹앱
 * HTML / CSS / JavaScript만 사용 (외부 라이브러리·서버 없음)
 */

/* ========== 공통 유틸리티 ========== */

/**
 * 입력값을 숫자로 변환. 빈 칸은 null, 잘못된 값은 NaN
 * @param {string} raw
 * @returns {number|null}
 */
function parseInput(raw) {
  const text = String(raw).trim();
  if (text === "") return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : NaN;
}

/**
 * 숫자를 보기 좋게 문자열로 (최대 소수 6자리)
 * @param {number} n
 * @returns {string}
 */
function fmt(n) {
  if (!Number.isFinite(n)) return String(n);
  return String(Number(n.toFixed(6)));
}

/**
 * 결과 영역에 텍스트 표시
 * @param {HTMLElement} el
 * @param {string} msg
 * @param {boolean} isError
 */
function showResult(el, msg, isError) {
  el.textContent = msg;
  el.classList.toggle("result--error", Boolean(isError));
}

/**
 * 입력이 정확히 몇 개 채워졌는지 (유효 숫자만 카운트)
 * @param {Array<number|null>} vals
 */
function countFilled(vals) {
  return vals.filter((v) => v !== null && !Number.isNaN(v)).length;
}

/* ========== 1. 옴의 법칙 계산기 ========== */

const ohmV = document.getElementById("ohm-v");
const ohmI = document.getElementById("ohm-i");
const ohmR = document.getElementById("ohm-r");
const ohmResult = document.getElementById("ohm-result");

document.getElementById("ohm-calc").addEventListener("click", () => {
  const V = parseInput(ohmV.value);
  const I = parseInput(ohmI.value);
  const R = parseInput(ohmR.value);

  // 잘못된 문자(숫자 아님) 검사
  if ([V, I, R].some((v) => Number.isNaN(v))) {
    showResult(ohmResult, "모든 입력은 숫자여야 합니다.", true);
    return;
  }

  const filled = countFilled([V, I, R]);

  // 세 값 모두 입력 → 검증
  if (filled === 3) {
    const expected = I * R;
    const tol = Math.max(1e-9, Math.abs(expected) * 1e-6);
    if (Math.abs(V - expected) <= tol) {
      showResult(
        ohmResult,
        "검증 결과: V = I × R 관계를 만족합니다.\n" +
          `확인: I × R = ${fmt(I)} A × ${fmt(R)} Ω = ${fmt(expected)} V\n` +
          `입력 V = ${fmt(V)} V → 일치`,
        false
      );
    } else {
      showResult(
        ohmResult,
        "검증 결과: V = I × R 관계를 만족하지 않습니다.\n" +
          `I × R = ${fmt(expected)} V 이지만, 입력 V = ${fmt(V)} V 입니다.`,
        true
      );
    }
    return;
  }

  // 정확히 두 값만 입력해야 계산
  if (filled !== 2) {
    showResult(
      ohmResult,
      "전압(V), 전류(I), 저항(R) 중 정확히 두 값만 입력해 주세요.\n" +
        "계산할 값은 비워 두세요.",
      true
    );
    return;
  }

  // V 계산: V = I × R
  if (V === null) {
    const vNew = I * R;
    ohmV.value = fmt(vNew);
    showResult(
      ohmResult,
      `사용 공식: V = I × R\n` +
        `V = ${fmt(I)} A × ${fmt(R)} Ω = ${fmt(vNew)} V`,
      false
    );
    return;
  }

  // I 계산: I = V / R
  if (I === null) {
    if (R === 0) {
      showResult(ohmResult, "I = V / R 에서 저항 R은 0이 될 수 없습니다.", true);
      return;
    }
    const iNew = V / R;
    ohmI.value = fmt(iNew);
    showResult(
      ohmResult,
      `사용 공식: I = V / R\n` +
        `I = ${fmt(V)} V / ${fmt(R)} Ω = ${fmt(iNew)} A`,
      false
    );
    return;
  }

  // R 계산: R = V / I
  if (R === null) {
    if (I === 0) {
      showResult(ohmResult, "R = V / I 에서 전류 I는 0이 될 수 없습니다.", true);
      return;
    }
    const rNew = V / I;
    ohmR.value = fmt(rNew);
    showResult(
      ohmResult,
      `사용 공식: R = V / I\n` +
        `R = ${fmt(V)} V / ${fmt(I)} A = ${fmt(rNew)} Ω`,
      false
    );
  }
});

document.getElementById("ohm-reset").addEventListener("click", () => {
  ohmV.value = "";
  ohmI.value = "";
  ohmR.value = "";
  showResult(ohmResult, "", false);
});

/* ========== 2. 전력 계산기 ========== */

const powerResult = document.getElementById("power-result");
const powerPanels = {
  vi: document.getElementById("panel-vi"),
  i2r: document.getElementById("panel-i2r"),
  v2r: document.getElementById("panel-v2r"),
};

/** 선택한 공식에 맞는 입력 패널만 표시 */
function updatePowerPanel() {
  const mode = document.querySelector('input[name="power-mode"]:checked').value;
  Object.keys(powerPanels).forEach((key) => {
    powerPanels[key].classList.toggle("hidden", key !== mode);
  });
}

document.querySelectorAll('input[name="power-mode"]').forEach((radio) => {
  radio.addEventListener("change", updatePowerPanel);
});
updatePowerPanel();

document.getElementById("power-calc").addEventListener("click", () => {
  const mode = document.querySelector('input[name="power-mode"]:checked').value;

  if (mode === "vi") {
    const V = parseInput(document.getElementById("pw-v-vi").value);
    const I = parseInput(document.getElementById("pw-i-vi").value);
    if (V === null || I === null || Number.isNaN(V) || Number.isNaN(I)) {
      showResult(powerResult, "전압 V[V]와 전류 I[A]를 모두 입력해 주세요.", true);
      return;
    }
    const P = V * I;
    showResult(
      powerResult,
      `공식: P = V × I\n` +
        `P = ${fmt(V)} V × ${fmt(I)} A = ${fmt(P)} W`,
      false
    );
    return;
  }

  if (mode === "i2r") {
    const I = parseInput(document.getElementById("pw-i-i2r").value);
    const R = parseInput(document.getElementById("pw-r-i2r").value);
    if (I === null || R === null || Number.isNaN(I) || Number.isNaN(R)) {
      showResult(powerResult, "전류 I[A]와 저항 R[Ω]를 모두 입력해 주세요.", true);
      return;
    }
    if (R <= 0) {
      showResult(powerResult, "저항 R은 0보다 커야 합니다.", true);
      return;
    }
    const P = I * I * R;
    showResult(
      powerResult,
      `공식: P = I² × R\n` +
        `P = (${fmt(I)} A)² × ${fmt(R)} Ω = ${fmt(P)} W`,
      false
    );
    return;
  }

  // P = V² / R
  const V = parseInput(document.getElementById("pw-v-v2r").value);
  const R = parseInput(document.getElementById("pw-r-v2r").value);
  if (V === null || R === null || Number.isNaN(V) || Number.isNaN(R)) {
    showResult(powerResult, "전압 V[V]와 저항 R[Ω]를 모두 입력해 주세요.", true);
    return;
  }
  if (R <= 0) {
    showResult(powerResult, "저항 R은 0보다 커야 합니다.", true);
    return;
  }
  const P = (V * V) / R;
  showResult(
    powerResult,
    `공식: P = V² / R\n` +
      `P = (${fmt(V)} V)² / ${fmt(R)} Ω = ${fmt(P)} W`,
    false
  );
});

document.getElementById("power-reset").addEventListener("click", () => {
  ["pw-v-vi", "pw-i-vi", "pw-i-i2r", "pw-r-i2r", "pw-v-v2r", "pw-r-v2r"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  showResult(powerResult, "", false);
});

/* ========== 3. 직렬 · 병렬 합성저항 ========== */

const resInput = document.getElementById("res-list");
const resResult = document.getElementById("res-result");

/**
 * 쉼표·공백으로 구분된 저항 문자열 파싱
 * @param {string} raw
 * @returns {number[]}
 */
function parseResistorList(raw) {
  return raw
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number(s));
}

document.getElementById("res-calc").addEventListener("click", () => {
  const mode = document.querySelector('input[name="res-mode"]:checked').value;
  const values = parseResistorList(resInput.value);

  if (values.length === 0) {
    showResult(resResult, "저항값을 입력해 주세요. 예: 100, 220, 330", true);
    return;
  }
  if (values.some((v) => !Number.isFinite(v))) {
    showResult(resResult, "모든 저항값은 숫자여야 합니다.", true);
    return;
  }
  if (values.length < 2) {
    showResult(resResult, "합성저항 계산에는 최소 2개 이상의 저항이 필요합니다.", true);
    return;
  }
  if (values.some((v) => v <= 0)) {
    showResult(resResult, "저항값은 모두 0보다 커야 합니다 [Ω].", true);
    return;
  }

  const labels = values.map((v, i) => `R${i + 1}=${fmt(v)}Ω`).join(", ");

  if (mode === "series") {
    const sum = values.reduce((a, b) => a + b, 0);
    const steps = values.map((v) => fmt(v)).join(" + ");
    showResult(
      resResult,
      `[직렬 연결]\n` +
        `R_total = R1 + R2 + R3 + ...\n` +
        `입력: ${labels}\n` +
        `계산: R_total = ${steps}\n` +
        `결과: R_total = ${fmt(sum)} Ω`,
      false
    );
    return;
  }

  // 병렬
  const reciprocals = values.map((r) => 1 / r);
  const invSum = reciprocals.reduce((a, b) => a + b, 0);
  const rTotal = 1 / invSum;
  const invTerms = values.map((r) => `1/${fmt(r)}`).join(" + ");

  showResult(
    resResult,
    `[병렬 연결]\n` +
      `1/R_total = 1/R1 + 1/R2 + 1/R3 + ...\n` +
      `입력: ${labels}\n` +
      `계산: 1/R_total = ${invTerms}\n` +
      `       1/R_total = ${fmt(invSum)}\n` +
      `결과: R_total = ${fmt(rTotal)} Ω`,
    false
  );
});

document.getElementById("res-reset").addEventListener("click", () => {
  resInput.value = "";
  showResult(resResult, "", false);
});

/* ========== 4. 회로이론 퀴즈 ========== */

/**
 * 퀴즈 데이터
 * answerIndex: 0=A, 1=B, 2=C, 3=D — 정답이 A,B,C,D에 골고루 분포
 */
const QUIZ = [
  {
    id: 1,
    topic: "KCL",
    question: "키르히호프 전류법칙(KCL)으로 옳은 설명은?",
    choices: [
      "한 노드에 들어오는 전류의 대수합과 나가는 전류의 대수합은 같다.",
      "폐회로를 따라 전압강하의 합은 항상 0이다.",
      "직렬 회로의 각 소자에 흐르는 전류는 서로 다르다.",
      "병렬 회로에서는 전압이 가지마다 다르게 걸린다.",
    ],
    answerIndex: 0, // A
    explain: "KCL은 노드에서 전하 보존(정상상태)을 나타냅니다.",
  },
  {
    id: 2,
    topic: "KVL",
    question: "키르히호프 전압법칙(KVL)의 내용으로 맞는 것은?",
    choices: [
      "노드에서 전류의 합은 0이다.",
      "임의의 폐회로에서 전압강하의 대수합은 0이다.",
      "저항이 클수록 반드시 전류도 커진다.",
      "직렬 회로에서 전압은 모든 소자에 동일하다.",
    ],
    answerIndex: 1, // B
    explain: "KVL은 폐회로를 따라 전위차(전압)의 합이 0임을 의미합니다.",
  },
  {
    id: 3,
    topic: "옴의 법칙",
    question: "옴의 법칙 V = I × R 에서, 전압 10 V, 저항 5 Ω 일 때 전류는?",
    choices: [
      "0.5 A",
      "5 A",
      "2 A",
      "50 A",
    ],
    answerIndex: 2, // C  (I = 10/5 = 2)
    explain: "I = V / R = 10 V / 5 Ω = 2 A 입니다.",
  },
  {
    id: 4,
    topic: "전력",
    question: "저항 R에 전압 V가 걸릴 때 소비 전력 P로 옳은 식은?",
    choices: [
      "P = R / V",
      "P = V / R",
      "P = V × R",
      "P = V² / R",
    ],
    answerIndex: 3, // D
    explain: "P = VI 이고 V = IR 이므로 P = V²/R, P = I²R 로도 쓸 수 있습니다.",
  },
  {
    id: 5,
    topic: "직렬·병렬",
    question: "저항 6 Ω 과 3 Ω 을 병렬 연결했을 때 등가저항은?",
    choices: [
      "2 Ω",
      "9 Ω",
      "18 Ω",
      "1.5 Ω",
    ],
    answerIndex: 0, // A  (1/Req = 1/6+1/3 = 1/2 → Req=2)
    explain: "1/R_eq = 1/6 + 1/3 = 1/2 이므로 R_eq = 2 Ω 입니다.",
  },
];

const quizRoot = document.getElementById("quiz-questions");
const quizScoreEl = document.getElementById("quiz-score");

/** 사용자가 고른 답 (문항 id → 선택 인덱스) */
const userAnswers = {};

/**
 * 퀴즈 UI 렌더링 및 이벤트 연결
 */
function renderQuiz() {
  quizRoot.innerHTML = "";
  Object.keys(userAnswers).forEach((k) => delete userAnswers[k]);

  QUIZ.forEach((item) => {
    const block = document.createElement("article");
    block.className = "quiz-item";
    block.dataset.quizId = String(item.id);

    const qTitle = document.createElement("p");
    qTitle.className = "quiz-item__q";
    qTitle.innerHTML =
      `<span class="quiz-item__topic">${item.topic}</span>` +
      `문제 ${item.id}. ${item.question}`;

    const opts = document.createElement("div");
    opts.className = "quiz-options";

    item.choices.forEach((text, idx) => {
      const label = document.createElement("label");
      label.className = "quiz-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `quiz-q${item.id}`;
      input.value = String(idx);

      const span = document.createElement("span");
      const letter = String.fromCharCode(65 + idx);
      span.textContent = `${letter}) ${text}`;

      label.appendChild(input);
      label.appendChild(span);
      opts.appendChild(label);

      // 선택 즉시 채점
      input.addEventListener("change", () => {
        onQuizAnswer(item.id, idx);
      });
    });

    const feedback = document.createElement("div");
    feedback.className = "quiz-feedback";
    feedback.dataset.for = String(item.id);
    feedback.hidden = true;

    block.appendChild(qTitle);
    block.appendChild(opts);
    block.appendChild(feedback);
    quizRoot.appendChild(block);
  });

  updateQuizScore();
}

/**
 * 한 문항 답안 처리 — 즉시 정오 표시
 * @param {number} quizId
 * @param {number} choiceIndex
 */
function onQuizAnswer(quizId, choiceIndex) {
  const item = QUIZ.find((q) => q.id === quizId);
  if (!item) return;

  userAnswers[quizId] = choiceIndex;

  const fb = document.querySelector(`.quiz-feedback[data-for="${quizId}"]`);
  const correct = choiceIndex === item.answerIndex;
  const letter = String.fromCharCode(65 + choiceIndex);
  const ansLetter = String.fromCharCode(65 + item.answerIndex);

  if (fb) {
    fb.hidden = false;
    fb.className = "quiz-feedback " + (correct ? "quiz-feedback--ok" : "quiz-feedback--bad");
    fb.textContent = correct
      ? `정답입니다. (${letter}) ${item.explain}`
      : `오답입니다. 선택: ${letter}, 정답: ${ansLetter}. ${item.explain}`;
  }

  updateQuizScore();
}

/**
 * 응답 수·총점 갱신
 */
function updateQuizScore() {
  const answered = Object.keys(userAnswers).length;
  const total = QUIZ.length;

  let correct = 0;
  QUIZ.forEach((q) => {
    if (userAnswers[q.id] === q.answerIndex) correct += 1;
  });

  if (answered < total) {
    quizScoreEl.className = "quiz-score";
    quizScoreEl.textContent =
      `진행: ${answered} / ${total}문항 응답 · 현재 맞힌 개수: ${correct}개`;
    return;
  }

  quizScoreEl.className = "quiz-score quiz-score--done";
  quizScoreEl.textContent = `총점: ${correct} / ${total}`;
}

document.getElementById("quiz-reset").addEventListener("click", renderQuiz);

// 페이지 로드 시 퀴즈 표시
renderQuiz();
