const chatContent = document.getElementById("chat-content");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const assessmentButton = document.getElementById("assessment-button");
const history = [];
let questionIndex = 0;
let score = 0;
let assessmentActive = false;

function scrollToLatest() {
  chatContent.scrollTop = chatContent.scrollHeight;
}

function addMessage(text, role = "assistant") {
  const row = document.createElement("div");
  row.className = "message " + role;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "W";
    avatar.setAttribute("aria-hidden", "true");
    row.appendChild(avatar);
  }
  row.appendChild(bubble);
  chatContent.appendChild(row);
  scrollToLatest();
}

function addChoices(items, callback) {
  const wrap = document.createElement("div");
  wrap.className = "quick-replies";
  items.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = item.label;
    button.addEventListener("click", () => {
      wrap.remove();
      addMessage(item.label, "user");
      callback(item.value);
    });
    wrap.appendChild(button);
  });
  chatContent.appendChild(wrap);
  scrollToLatest();
}

async function sendMessage(text) {
  if (!text.trim() || assessmentActive) return;
  addMessage(text.trim(), "user");
  history.push({ role: "user", content: text.trim() });
  chatInput.value = "";
  chatInput.disabled = true;

  const pending = document.createElement("div");
  pending.className = "message assistant";
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = "W";
  const bubble = document.createElement("div");
  bubble.className = "bubble typing";
  bubble.textContent = "Thinking";
  pending.append(avatar, bubble);
  chatContent.appendChild(pending);
  scrollToLatest();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    });
    if (!response.ok) throw new Error("Assistant request failed");
    const data = await response.json();
    const reply = data.reply || "Could you tell me a little more?";
    pending.remove();
    addMessage(reply);
    history.push({ role: "assistant", content: reply });
  } catch {
    pending.remove();
    addMessage("I couldn't reach the assistant service just now. Please try again, or use the short English check.");
  } finally {
    chatInput.disabled = false;
    chatInput.focus();
  }
}

chatForm.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(chatInput.value);
});

document.querySelectorAll("[data-send]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".quick-replies")?.remove();
    sendMessage(button.dataset.send);
  });
});

const questions = [
  { q: "Choose the correct sentence.", options: ["She work every day.", "She works every day.", "She working every day."], answer: 1, why: "In the present simple, he, she and it usually take a verb ending in -s." },
  { q: "Complete: I have lived here ___ 2021.", options: ["for", "since", "during"], answer: 1, why: "Use since with the point when a period started." },
  { q: "What does “reliable” mean?", options: ["Can be trusted", "Very expensive", "Difficult to find"], answer: 0, why: "Reliable means dependable or trustworthy." },
  { q: "Choose the most natural response: “Would you mind opening the window?”", options: ["Yes, I would mind.", "Not at all.", "I don't know the window."], answer: 1, why: "Not at all is a natural, polite way to agree to this request." },
  { q: "Complete: If I had more time, I ___ another language.", options: ["will learn", "learned", "would learn"], answer: 2, why: "The second conditional uses would + the base form of the verb." },
  { q: "The meeting was postponed ___ the manager was ill.", options: ["because", "although", "unless"], answer: 0, why: "Because introduces the reason something happened." },
  { q: "Which is most appropriate in a professional email?", options: ["Send me the file now.", "Could you please send me the file?", "You must send file."], answer: 1, why: "This is a clear and polite professional request." },
  { q: "By next June, I ___ my degree.", options: ["will finish", "will have finished", "finish"], answer: 1, why: "The future perfect describes something completed before a future point." }
];

function startAssessment() {
  if (assessmentActive) return;
  assessmentActive = true;
  score = 0;
  questionIndex = 0;
  assessmentButton.disabled = true;
  document.querySelector(".quick-replies")?.remove();
  addMessage("Let's try eight short questions about grammar, vocabulary and practical communication. I'll explain each answer. This is a small demonstration, not a validated placement examination.");
  askQuestion();
}

function askQuestion() {
  if (questionIndex >= questions.length) {
    showResult();
    return;
  }
  const item = questions[questionIndex];
  const progress = document.createElement("div");
  progress.className = "assessment-progress";
  const label = document.createElement("span");
  label.textContent = "QUESTION " + (questionIndex + 1) + " OF " + questions.length;
  const track = document.createElement("div");
  track.className = "progress-track";
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = ((questionIndex / questions.length) * 100) + "%";
  track.appendChild(fill);
  progress.append(label, track);
  chatContent.appendChild(progress);
  addMessage(item.q);
  addChoices(item.options.map((label, index) => ({ label, value: index })), value => {
    if (value === item.answer) score++;
    addMessage(value === item.answer ? "Correct. " + item.why : "Not quite. " + item.why);
    questionIndex++;
    window.setTimeout(askQuestion, 350);
  });
}

function showResult() {
  assessmentActive = false;
  assessmentButton.disabled = false;
  const percentage = Math.round((score / questions.length) * 100);
  const interpretation = percentage < 35
    ? "This short sample suggests that reviewing core foundations may be a useful next step."
    : percentage < 70
      ? "You showed some developing knowledge. A fuller assessment could help identify your strongest areas and learning priorities."
      : "You answered many of these sample questions correctly. A fuller assessment would help explore more advanced skills.";
  addMessage("Your result: " + score + " out of " + questions.length + " (" + percentage + "%). " + interpretation + " This quiz only samples grammar and vocabulary; it cannot reliably determine a CEFR level or assess speaking, listening and writing.");
  addMessage("Would you like to share your learning goals so the school team can follow up?");
  addChoices([
    { label: "Request a free consultation", value: "lead" },
    { label: "Tell me about my learning goals", value: "talk" }
  ], value => {
    if (value === "lead") showLeadForm();
    else sendMessage("I'd like to discuss my learning goals and possible next steps.");
  });
}

function showLeadForm() {
  const form = document.createElement("form");
  form.className = "lead-form";
  const name = document.createElement("input");
  name.name = "name";
  name.placeholder = "Your name";
  name.autocomplete = "name";
  name.required = true;
  const email = document.createElement("input");
  email.name = "email";
  email.type = "email";
  email.placeholder = "Email address";
  email.autocomplete = "email";
  email.required = true;
  const phone = document.createElement("input");
  phone.name = "phone";
  phone.type = "tel";
  phone.placeholder = "Phone (optional)";
  phone.autocomplete = "tel";
  const consentLabel = document.createElement("label");
  consentLabel.className = "consent-label";
  const consent = document.createElement("input");
  consent.type = "checkbox";
  consent.required = true;
  consentLabel.append(consent, document.createTextNode("I agree to be contacted about my inquiry (demo only)."));
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "assessment-link";
  submit.textContent = "Send consultation request";
  const note = document.createElement("small");
  note.textContent = "Prototype only: details are not stored or sent to a real school.";
  form.append(name, email, phone, consentLabel, submit, note);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;
    const values = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, goal: history.map(message => message.content).join(" | ") })
      });
      if (!response.ok) throw new Error("Lead request failed");
      const result = await response.json();
      form.remove();
      addMessage(result.message || "Thank you. Your demo request has been recorded locally.");
    } catch {
      submit.disabled = false;
      note.textContent = "The demo request could not be processed. Please try again.";
    }
  });

  chatContent.appendChild(form);
  scrollToLatest();
}

assessmentButton.addEventListener("click", startAssessment);
