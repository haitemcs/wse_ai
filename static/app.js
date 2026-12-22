const chatContent = document.getElementById("chat-content");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const history = [];
let questionIndex = 0;
let assessmentMode = false;
let score = 0;
let answered = 0;

function addMessage(text, role="assistant") {
  const row = document.createElement("div");
  row.className = "message " + role;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "W";
    row.appendChild(avatar);
  }
  row.appendChild(bubble);
  chatContent.appendChild(row);
  chatContent.scrollTop = chatContent.scrollHeight;
}

function addChoices(items, callback) {
  const wrap = document.createElement("div");
  wrap.className = "quick-replies";
  items.forEach(item => {
    const button = document.createElement("button");
    button.textContent = item.label;
    button.onclick = () => {
      wrap.remove();
      addMessage(item.label, "user");
      callback(item.value);
    };
    wrap.appendChild(button);
  });
  chatContent.appendChild(wrap);
  chatContent.scrollTop = chatContent.scrollHeight;
}

async function sendMessage(text) {
  if (!text.trim()) return;
  addMessage(text, "user");
  history.push({role:"user", content:text});
  chatInput.value = "";
  const pending = document.createElement("div");
  pending.className = "message assistant";
  pending.innerHTML = '<div class="message-avatar">W</div><div class="bubble">Thinking…</div>';
  chatContent.appendChild(pending);
  chatContent.scrollTop = chatContent.scrollHeight;
  try {
    const response = await fetch("/api/chat", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:history})
    });
    const data = await response.json();
    pending.remove();
    addMessage(data.reply || "Could you tell me a little more?");
    history.push({role:"assistant", content:data.reply || ""});
  } catch {
    pending.remove();
    addMessage("The local assistant service is unavailable. Please check that the app is running.");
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
  {q:"Choose the correct sentence.", options:["She work every day.","She works every day.","She working every day."], answer:1, why:"With he, she or it in the present simple, the verb usually takes -s."},
  {q:"Complete: I have lived here ___ 2021.", options:["for","since","during"], answer:1, why:"Use since with the starting point of a period."},
  {q:"What does “reliable” mean?", options:["Can be trusted","Very expensive","Difficult to find"], answer:0, why:"Reliable means dependable or trustworthy."},
  {q:"Choose the most natural response: “Would you mind opening the window?”", options:["Yes, I would mind.","Not at all.","I don't know the window."], answer:1, why:"Not at all is a polite way to agree to a request."},
  {q:"Complete: If I had more time, I ___ another language.", options:["will learn","learned","would learn"], answer:2, why:"The second conditional uses would + base verb."},
  {q:"Choose the best word: The meeting was postponed ___ the manager was ill.", options:["because","although","unless"], answer:0, why:"Because introduces the reason."},
  {q:"Which sentence is most appropriate in a professional email?", options:["Send me the file now.","Could you please send me the file?","You must send file."], answer:1, why:"This is a polite, professional request."},
  {q:"Complete: By next June, I ___ my degree.", options:["will finish","will have finished","finish"], answer:1, why:"The future perfect describes an action completed before a future point."}
];

function startAssessment() {
  assessmentMode = true; score = 0; answered = 0; questionIndex = 0;
  addMessage("Let's do a short English check. I'll ask eight questions covering grammar, vocabulary and practical communication. This is an indicative demo, not an official CEFR test.");
  askQuestion();
}
function askQuestion() {
  if (questionIndex >= questions.length) return showResult();
  const item = questions[questionIndex];
  addMessage("Question " + (questionIndex+1) + " of " + questions.length + ": " + item.q);
  addChoices(item.options.map((label,i)=>({label,value:i})), value => {
    answered++;
    if (value === item.answer) score++;
    addMessage(item.why);
    questionIndex++;
    setTimeout(askQuestion, 450);
  });
}
function showResult() {
  assessmentMode = false;
  const ratio = score / questions.length;
  const level = ratio < .25 ? "A1–A2" : ratio < .5 ? "A2–B1" : ratio < .75 ? "B1–B2" : "B2 (indicative)";
  addMessage("Your demo result: " + score + "/" + questions.length + " correct. Your indicative range is " + level + ". This short quiz cannot reliably certify a CEFR level; speaking, listening and writing would need separate assessment.");
  addMessage("Based on this result, a useful next step would be a fuller placement conversation with a learning adviser, followed by a study plan matched to your goals.");
  addChoices([{label:"Request a free consultation",value:"lead"},{label:"Discuss my learning goals",value:"talk"}], value => {
    if (value === "lead") showLeadForm();
    else sendMessage("I'd like to discuss my learning goals and possible next steps.");
  });
}
function showLeadForm() {
  const form = document.createElement("form");
  form.className = "lead-form";
  form.style.cssText = "margin:12px 10px 18px 34px;display:grid;gap:8px";
  form.innerHTML = '<input required name="name" placeholder="Your name" style="padding:11px;border:1px solid #e7e2df"><input required type="email" name="email" placeholder="Email address" style="padding:11px;border:1px solid #e7e2df"><input name="phone" placeholder="Phone (optional)" style="padding:11px;border:1px solid #e7e2df"><button class="assessment-link">Send consultation request</button><small style="color:#999">Demo only: this request is not sent to the school.</small>';
  form.onsubmit = async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const response = await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,goal:history.map(m=>m.content).join(" | ")})});
    const result = await response.json();
    form.remove();
    addMessage(result.message);
  };
  chatContent.appendChild(form);
  chatContent.scrollTop = chatContent.scrollHeight;
}
document.getElementById("assessment-button").addEventListener("click", startAssessment);
