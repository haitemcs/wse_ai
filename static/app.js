const chatContent=document.getElementById("chat-content");
const chatForm=document.getElementById("chat-form");
const chatInput=document.getElementById("chat-input");
const sendButton=chatForm.querySelector('button[type="submit"]');
const history=[];
let isSending=false, questionIndex=0, score=0;

function addMessage(text,role="assistant"){
  const row=document.createElement("div"); row.className="message "+role;
  const bubble=document.createElement("div"); bubble.className="bubble"; bubble.textContent=text;
  if(role==="assistant"){const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent="W";row.appendChild(avatar);}
  row.appendChild(bubble);chatContent.appendChild(row);chatContent.scrollTop=chatContent.scrollHeight;return row;
}
function addChoices(items,callback){
  const wrap=document.createElement("div");wrap.className="quick-replies";
  items.forEach(item=>{const button=document.createElement("button");button.type="button";button.textContent=item.label;button.onclick=()=>{wrap.remove();addMessage(item.label,"user");callback(item.value);};wrap.appendChild(button);});
  chatContent.appendChild(wrap);chatContent.scrollTop=chatContent.scrollHeight;
}
async function checkAIStatus(){
  try{
    const response=await fetch("/api/status");const status=await response.json();
    if(!status.ai_configured){addMessage("The live AI consultant is not configured. Add your OpenAI API key to the local .env file and restart the server to activate the conversation.");chatInput.disabled=true;sendButton.disabled=true;chatInput.placeholder="Configure the AI key to start chatting";return;}
    addMessage("Hi! I'm your English-learning consultant. I'll ask a few questions to understand your goals and help you decide on a useful next step. What brings you here today?");
  }catch{addMessage("I can't reach the assistant server. Make sure the app is running, then refresh.");chatInput.disabled=true;sendButton.disabled=true;}
}
async function sendMessage(text){
  if(!text.trim()||isSending)return;
  document.querySelector(".quick-replies")?.remove();addMessage(text,"user");history.push({role:"user",content:text});chatInput.value="";
  isSending=true;chatInput.disabled=true;sendButton.disabled=true;const pending=addMessage("Thinking…");pending.classList.add("pending");
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
    const data=await response.json();pending.remove();
    if(!response.ok){addMessage(data.detail||"The AI service is unavailable. Please try again.");return;}
    const reply=data.reply||"I couldn't form a response. Could you rephrase that?";addMessage(reply);history.push({role:"assistant",content:reply});
  }catch{pending.remove();addMessage("I couldn't connect to the AI server. Check your connection and try again.");}
  finally{isSending=false;chatInput.disabled=false;sendButton.disabled=false;chatInput.focus();}
}
chatForm.addEventListener("submit",event=>{event.preventDefault();sendMessage(chatInput.value);});
document.querySelectorAll("[data-send]").forEach(button=>button.addEventListener("click",()=>sendMessage(button.dataset.send)));

const questions=[
{q:"Choose the correct sentence.",options:["She work every day.","She works every day.","She working every day."],answer:1,why:"With he, she or it in the present simple, the verb usually takes -s."},
{q:"Complete: I have lived here ___ 2021.",options:["for","since","during"],answer:1,why:"Use since with the starting point of a period."},
{q:"What does “reliable” mean?",options:["Can be trusted","Very expensive","Difficult to find"],answer:0,why:"Reliable means dependable or trustworthy."},
{q:"Choose the most natural response: “Would you mind opening the window?”",options:["Yes, I would mind.","Not at all.","I don't know the window."],answer:1,why:"Not at all is a polite way to agree to a request."},
{q:"Complete: If I had more time, I ___ another language.",options:["will learn","learned","would learn"],answer:2,why:"The second conditional uses would + base verb."},
{q:"Choose the best word: The meeting was postponed ___ the manager was ill.",options:["because","although","unless"],answer:0,why:"Because introduces the reason."},
{q:"Which sentence is most appropriate in a professional email?",options:["Send me the file now.","Could you please send me the file?","You must send file."],answer:1,why:"This is a polite, professional request."},
{q:"Complete: By next June, I ___ my degree.",options:["will finish","will have finished","finish"],answer:1,why:"The future perfect describes an action completed before a future point."}
];
function startAssessment(){score=0;questionIndex=0;addMessage("Let's do a short English check: eight questions on grammar, vocabulary and practical communication. This is indicative only, not an official CEFR test.");askQuestion();}
function askQuestion(){
  if(questionIndex>=questions.length)return showResult();const item=questions[questionIndex];
  addMessage("Question "+(questionIndex+1)+" of "+questions.length+": "+item.q);
  addChoices(item.options.map((label,index)=>({label,value:index})),value=>{if(value===item.answer)score++;addMessage(item.why);questionIndex++;setTimeout(askQuestion,450);});
}
function showResult(){
  const ratio=score/questions.length;const level=ratio<.25?"A1–A2":ratio<.5?"A2–B1":ratio<.75?"B1–B2":"B2 (indicative)";
  addMessage("Your demo result: "+score+"/"+questions.length+" correct. Indicative range: "+level+". This short quiz cannot certify a CEFR level; speaking, listening and writing need separate assessment.");
  addMessage("A useful next step is a fuller placement conversation and a study plan matched to your goals.");
  addChoices([{label:"Request a free consultation",value:"lead"},{label:"Discuss my learning goals",value:"talk"}],value=>value==="lead"?showLeadForm():sendMessage("I'd like to discuss my learning goals and possible next steps."));
}
function showLeadForm(){
  const form=document.createElement("form");form.className="lead-form";form.style.cssText="margin:12px 10px 18px 34px;display:grid;gap:8px";
  form.innerHTML='<input required name="name" placeholder="Your name" style="padding:11px;border:1px solid #e7e2df"><input required type="email" name="email" placeholder="Email address" style="padding:11px;border:1px solid #e7e2df"><input name="phone" placeholder="Phone (optional)" style="padding:11px;border:1px solid #e7e2df"><button class="assessment-link" type="submit">Send consultation request</button><small style="color:#999">Demo only: this request is not sent to the school.</small>';
  form.onsubmit=async event=>{event.preventDefault();const values=Object.fromEntries(new FormData(form));try{const response=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,goal:history.map(m=>m.content).join(" | ")})});const result=await response.json();if(!response.ok)throw new Error(result.detail||"Request could not be processed.");form.remove();addMessage(result.message);}catch(error){addMessage(error.message||"The request could not be processed.");}};
  chatContent.appendChild(form);chatContent.scrollTop=chatContent.scrollHeight;
}
document.getElementById("assessment-button").addEventListener("click",startAssessment);
checkAIStatus();
