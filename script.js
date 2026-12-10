const questionBank = [
  {
    question: "¿Qué aspecto se debe evitar al redactar una pregunta de investigación?",
    answers: ["Responder solo con sí o no", "Relacionarla con los objetivos", "Usar un lenguaje claro y sencillo", "Delimitar el espacio y el tiempo"],
    correct: 0,
    explanation: "Una pregunta de investigación debe permitir una respuesta amplia y analítica, no limitarse únicamente a un sí o un no."
  },
  {
    question: "¿Cuál de las siguientes preguntas es adecuada para una investigación?",
    answers: ["¿Los estudiantes utilizan celulares?", "¿Cómo influyen educación, alimentación y familia en jóvenes?", "¿Qué pasa con la educación en todo el mundo?", "¿Cómo influye la lectura en la comprensión lectora?"],
    correct: 3,
    explanation: "La opción D plantea una relación concreta que puede investigarse y analizarse."
  },
  {
    question: "Al delimitar un tema de investigación se consideran cuatro aspectos: espacio, tiempo, población y contenido.",
    answers: ["Verdadero", "Falso"],
    correct: 0,
    explanation: "La afirmación es verdadera: esos cuatro aspectos ayudan a delimitar el tema de investigación."
  },
  {
    question: "¿Cuál de estos ejemplos muestra una variable cualitativa ordinal?",
    answers: ["Niveles de satisfacción", "Estatura en metros", "Número de estudiantes", "Color de ojos"],
    correct: 0,
    explanation: "Los niveles de satisfacción son categorías cualitativas que pueden ordenarse (por ejemplo: bajo, medio y alto)."
  },
  {
    question: "Según la tabla de verbos para objetivos, ¿qué verbo corresponde a «establecer resultados»?",
    answers: ["Describir", "Comparar", "Relacionar", "Determinar"],
    correct: 3,
    explanation: "Según la respuesta indicada en el material, el verbo correspondiente es «Determinar»."
  }
];

const QUESTION_TIME = 20;
const POINTS_PER_QUESTION = 100;
let questions = [];
let current = 0;
let score = 0;
let correctCount = 0;
let timeLeft = QUESTION_TIME;
let timerId = null;
let answered = false;

const $ = (id) => document.getElementById(id);
const questionEl = $("question");
const answersEl = $("answers");
const feedbackEl = $("feedback");
const nextBtn = $("next-btn");

function shuffleQuestions() {
  // Fisher-Yates: mezcla las preguntas sin repetirlas durante la partida.
  const shuffled = [...questionBank];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function startGame() {
  clearInterval(timerId);
  questions = shuffleQuestions();
  current = 0;
  score = 0;
  correctCount = 0;
  $("score").textContent = "0";
  $("start-screen").classList.add("hidden");
  $("result").classList.add("hidden");
  $("quiz").classList.remove("hidden");
  renderQuestion();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = QUESTION_TIME;
  updateTimer();
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateTimer();
    if (timeLeft <= 0) {
      clearInterval(timerId);
      if (!answered) handleTimeout();
    }
  }, 1000);
}

function updateTimer() {
  $("timer").textContent = timeLeft;
  $("timer").parentElement.classList.toggle("warning", timeLeft <= 5);
}

function renderQuestion() {
  answered = false;
  const item = questions[current];
  $("question-count").textContent = `Pregunta ${current + 1} de ${questions.length}`;
  $("progress").style.width = `${(current / questions.length) * 100}%`;
  questionEl.textContent = item.question;
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  nextBtn.disabled = true;
  nextBtn.innerHTML = current === questions.length - 1 ? "Ver resultados <span aria-hidden='true'>→</span>" : "Siguiente <span aria-hidden='true'>→</span>";
  $("points-hint").textContent = `Respuesta correcta: +${POINTS_PER_QUESTION} puntos`;
  answersEl.innerHTML = "";

  item.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer";
    button.type = "button";
    button.innerHTML = `<span class="option-letter">${String.fromCharCode(65 + index)}</span><span></span>`;
    button.querySelector("span:last-child").textContent = answer;
    button.addEventListener("click", () => selectAnswer(index));
    answersEl.appendChild(button);
  });
  startTimer();
}

function selectAnswer(index) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);
  const item = questions[current];
  const buttons = [...answersEl.querySelectorAll(".answer")];
  buttons.forEach((button, i) => {
    button.disabled = true;
    if (i === item.correct) button.classList.add("correct");
    if (i === index && index !== item.correct) button.classList.add("incorrect");
  });

  if (index === item.correct) {
    score += POINTS_PER_QUESTION;
    correctCount += 1;
    $("score").textContent = score;
    feedbackEl.textContent = `¡Correcto! ${item.explanation}`;
    feedbackEl.classList.add("good");
  } else {
    feedbackEl.textContent = `Respuesta incorrecta. ${item.explanation}`;
    feedbackEl.classList.add("bad");
  }
  nextBtn.disabled = false;
}

function handleTimeout() {
  answered = true;
  const item = questions[current];
  [...answersEl.querySelectorAll(".answer")].forEach((button, i) => {
    button.disabled = true;
    if (i === item.correct) button.classList.add("correct");
  });
  feedbackEl.textContent = `Se acabó el tiempo. ${item.explanation}`;
  feedbackEl.classList.add("bad");
  nextBtn.disabled = false;
}

function showResults() {
  clearInterval(timerId);
  $("quiz").classList.add("hidden");
  $("result").classList.remove("hidden");
  $("final-score").textContent = score;
  $("result-title").textContent = correctCount === questions.length ? "¡Excelente!" : correctCount >= 3 ? "¡Buen trabajo!" : "¡Sigue practicando!";
  $("result-copy").textContent = `Has respondido correctamente ${correctCount} de ${questions.length} preguntas.`;
  $("result-detail").textContent = `Tu resultado es ${Math.round((correctCount / questions.length) * 100)}% de aciertos.`;
}

nextBtn.addEventListener("click", () => {
  if (!answered) return;
  if (current < questions.length - 1) {
    current += 1;
    renderQuestion();
  } else {
    showResults();
  }
});

$("start-btn").addEventListener("click", startGame);
$("restart-btn").addEventListener("click", startGame);
