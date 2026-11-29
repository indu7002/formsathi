const FORMS = {
  kyc: {
    title: "BANK KYC & ACCOUNT UPDATE FORM",
    intro: { "en-IN": "Namaste! Let us fill your Bank KYC form. ", "hi-IN": "Namaste! Chaliye aapka Bank KYC form bharte hain. ", "kn-IN": "Namaskara! Nimma Bank KYC form tumbona. " },
    fields: [
      { id: "name", label: "Applicant Full Name", q: { "en-IN": "What is your full name?", "hi-IN": "Aapka poora naam kya hai?", "kn-IN": "Nimma poorthi hesaru enu?" } },
      { id: "mobile", label: "Registered Mobile Number (10 Digits)", critical: true, len: 10, q: { "en-IN": "Please tell me your 10-digit mobile number.", "hi-IN": "Apna 10 ankon ka mobile number bataiye.", "kn-IN": "Nimma hattu ankigala mobile number heli." } },
      { id: "account", label: "Bank Account Number", critical: true, minLen: 9, q: { "en-IN": "Please tell me your bank account number.", "hi-IN": "Apna bank account number bataiye.", "kn-IN": "Nimma bank khate sankhye heli." } },
      { id: "ifsc", label: "Branch IFSC Code", q: { "en-IN": "What is your bank IFSC code?", "hi-IN": "Aapke bank ka IFSC code kya hai?", "kn-IN": "Nimma bank IFSC code enu?" } },
      { id: "address", label: "Permanent Residential Address", q: { "en-IN": "What is your residential address?", "hi-IN": "Aapka poora pata kya hai?", "kn-IN": "Nimma vilasa enu?" } }
    ]
  },
  opd: {
    title: "GOVERNMENT HOSPITAL OPD REGISTRATION",
    intro: { "en-IN": "Namaste! Let us fill your Hospital OPD slip. ", "hi-IN": "Namaste! Chaliye Hospital OPD parchi bharte hain. ", "kn-IN": "Namaskara! Hospital OPD form tumbona. " },
    fields: [
      { id: "name", label: "Patient Full Name", q: { "en-IN": "What is the patient's full name?", "hi-IN": "Mareez ka poora naam kya hai?", "kn-IN": "Rogiya poorthi hesaru enu?" } },
      { id: "age", label: "Age & Gender", q: { "en-IN": "What is the patient's age and gender?", "hi-IN": "Mareez ki umar aur gender kya hai?", "kn-IN": "Vayassu mattu linga enu?" } },
      { id: "mobile", label: "Emergency Contact Number", critical: true, len: 10, q: { "en-IN": "Tell me a 10-digit contact mobile number.", "hi-IN": "10 ankon ka mobile number bataiye.", "kn-IN": "Nimma hattu ankigala mobile number heli." } },
      { id: "symptoms", label: "Symptoms / Medical Department", q: { "en-IN": "What symptoms do you have, or which department?", "hi-IN": "Aapko kya takleef hai?", "kn-IN": "Nimge enu samasye ide?" } }
    ]
  },
  scheme: {
    title: "PM-KISAN SAMMAN NIDHI APPLICATION",
    intro: { "en-IN": "Namaste! Let us fill your PM-Kisan application. ", "hi-IN": "Namaste! Chaliye PM-Kisan aavedan bharte hain. ", "kn-IN": "Namaskara! PM-Kisan arji tumbona. " },
    fields: [
      { id: "name", label: "Farmer Full Name", q: { "en-IN": "What is the applicant's full name?", "hi-IN": "Aavedak ka poora naam kya hai?", "kn-IN": "Arjidarara hesaru enu?" } },
      { id: "district", label: "Village, District & State", q: { "en-IN": "Which district and state do you live in?", "hi-IN": "Aapka zila aur rajya kaunsa hai?", "kn-IN": "Nimma jille mattu rajya yavudu?" } },
      { id: "account", label: "DBT Bank Account Number", critical: true, minLen: 9, q: { "en-IN": "Tell me your bank account number for direct benefit transfer.", "hi-IN": "Apna bank account number bataiye.", "kn-IN": "Nimma bank khate sankhye heli." } },
      { id: "land", label: "Cultivable Land Area (Acres)", q: { "en-IN": "How many acres of agricultural land do you own?", "hi-IN": "Aapke paas kitni zameen hai?", "kn-IN": "Nimma hattira eshtu ekare bhoomi ide?" } }
    ]
  }
};

const MSG = {
  "en-IN": { got: v => `Got it, ${v}. `, ask: c => `I heard ${c}. Is this correct? Say Yes or No.`, re: l => `Please say the ${l} again clearly.`, fix: "Let us fix that. ", short: "Number too short. Please say the full number again.", done: "Form complete! Please verify your numbers and click Download." },
  "hi-IN": { got: v => `Theek hai, ${v}. `, ask: c => `Maine ${c} suna. Kya yeh sahi hai? Haan ya Na bolein.`, re: l => `Kripya ${l} phir se saaf bolein.`, fix: "Ise phir se bharte hain. ", short: "Number adhoora hai. Poora number phir se bolein.", done: "Form poora ho gaya hai! Kripya jaanch karein aur Download karein." },
  "kn-IN": { got: v => `Sari, ${v}. `, ask: c => `Naanu ${c} kelisikonde. Idu sariyagideya? Howdu athava Illa heli.`, re: l => `Dayavittu ${l} mattomme heli.`, fix: "Idannu mattomme tumbona. ", short: "Sankhye kadime ide. Poorthi sankhye heli.", done: "Form poorthi aagide! Dayavittu parikshisi mattu Download maadi." }
};

let currentKey = 'kyc', step = 0, awaitingConfirm = false, pendingValue = '', recognition = null;

function speak(text) {
  document.getElementById('promptText').innerText = text;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const wanted = document.getElementById('langSelect').value;
    const voices = window.speechSynthesis.getVoices();
    const ok = voices.some(v => v.lang.toLowerCase().startsWith(wanted.split('-')));
    u.lang = ok ? wanted : 'en-IN';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  }
}

function goHome() { window.speechSynthesis.cancel(); document.getElementById('workView').style.display = 'none'; document.getElementById('homeView').style.display = 'block'; }
function startForm(key) { currentKey = key; document.getElementById('homeView').style.display = 'none'; document.getElementById('workView').style.display = 'block'; renderForm(true); }

function updateProgress() {
  const total = FORMS[currentKey].fields.length;
  document.getElementById('progressBar').style.width = Math.min(100, Math.round((step / total) * 100)) + '%';
  document.getElementById('stepCounter').innerText = step >= total ? 'Completed ✓' : `Question ${step + 1} of ${total}`;
}

function renderForm(intro = false) {
  const form = FORMS[currentKey], lang = document.getElementById('langSelect').value;
  document.getElementById('formTitle').innerText = form.title;
  const box = document.getElementById('formFields'); box.innerHTML = '';
  form.fields.forEach((f, i) => {
    box.innerHTML += `<div id="row-${i}" class="field-row ${i===0?'active':''} ${f.critical?'critical':''}"><label>${f.label} ${f.critical?'⚠️ (Digit Verification)':''}</label><input id="input-${i}" type="text" placeholder="Waiting for voice..." /></div>`;
  });
  step = 0; awaitingConfirm = false; updateProgress();
  speak((intro ? form.intro[lang] : '') + form.fields.q[lang]);
}

function askCurrentQuestion(say = true) {
  const form = FORMS[currentKey], lang = document.getElementById('langSelect').value;
  updateProgress();
  document.querySelectorAll('.field-row').forEach((r, i) => r.classList.toggle('active', i === step));
  const msg = step >= form.fields.length ? MSG[lang].done : form.fields[step].q[lang];
  if (say) speak(msg); else document.getElementById('promptText').innerText = msg;
}

function cleanSpoken(raw, field) {
  let t = raw.trim().replace(/^(my full name is|my name is|this is|i am|mera poora naam|mera naam|naam|nanna poorthi hesaru|nanna hesaru|hesaru)\s+/i, '').replace(/\s+(hai|hoon|ide|agide)$/i, '').trim();
  if (field.critical || field.id === 'mobile' || field.id === 'account') { const d = t.replace(/\D/g, ''); if (d.length >= 4) return d; }
  if (field.id === 'ifsc') return t.replace(/\s+/g, '').toUpperCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function processInput(raw) {
  if (!raw) return;
  document.getElementById('transcriptBox').innerText = `Heard: "${raw}"`;
  const low = raw.toLowerCase(), form = FORMS[currentKey], lang = document.getElementById('langSelect').value, m = MSG[lang];
  if (low.includes('repeat') || low.includes('phir se') || low.includes('mattomme')) { askCurrentQuestion(true); return; }
  if (low.includes('go back') || low.includes('wrong') || low.includes('galat') || low.includes('tappu')) {
    awaitingConfirm = false; if (step > 0) step--;
    document.getElementById('input-' + step).value = ''; document.getElementById('row-' + step).classList.remove('filled');
    updateProgress(); speak(m.fix + form.fields[step].q[lang]); return;
  }
  if (awaitingConfirm) {
    if (/yes|haan|ha|correct|sahi|howdu|sari/i.test(low)) {
      document.getElementById('input-' + step).value = pendingValue; document.getElementById('row-' + step).classList.add('filled');
      awaitingConfirm = false; step++; askCurrentQuestion(true);
    } else { awaitingConfirm = false; speak(m.re(form.fields[step].label)); }
    return;
  }
  if (step >= form.fields.length) return;
  const field = form.fields[step], cleaned = cleanSpoken(raw, field);
  if ((field.len && cleaned.length !== field.len) || (field.minLen && cleaned.length < field.minLen)) { speak(m.short); return; }
  if (field.critical) {
    pendingValue = cleaned; awaitingConfirm = true;
    document.getElementById('input-' + step).value = cleaned + " (Confirming...)";
    speak(m.ask(cleaned.match(/.{1,4}/g).join(' - '))); return;
  }
  document.getElementById('input-' + step).value = cleaned; document.getElementById('row-' + step).classList.add('filled');
  step++; updateProgress();
  document.querySelectorAll('.field-row').forEach((r, i) => r.classList.toggle('active', i === step));
  speak(m.got(cleaned) + (step < form.fields.length ? form.fields[step].q[lang] : m.done));
}

function toggleMic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert("Please use Google Chrome or Edge."); return; }
  window.speechSynthesis.cancel();
  const btn = document.getElementById('micBtn');
  if (recognition) { recognition.stop(); recognition = null; btn.classList.remove('listening'); return; }
  recognition = new SR();
  recognition.lang = document.getElementById('langSelect').value;
  recognition.onstart = () => { btn.classList.add('listening'); btn.innerHTML = '🛑 Listening...'; };
  recognition.onresult = (e) => { processInput(e.results.transcript); };
  recognition.onerror = () => { btn.classList.remove('listening'); btn.innerHTML = '🎤 Tap to<br>Speak'; };
  recognition.onend = () => { btn.classList.remove('listening'); btn.innerHTML = '🎤 Tap to<br>Speak'; recognition = null; };
  recognition.start();
}

function submitManual() { const i = document.getElementById('manualInput'); processInput(i.value); i.value = ''; }
function changeLang() { if (document.getElementById('workView').style.display === 'block') askCurrentQuestion(true); }
function resetForm() { renderForm(true); }
function handleCustomUpload(e) {
  const file = e.target.files; if (!file) return;
  startForm('kyc'); document.getElementById('formTitle').innerText = "CUSTOM FORM: " + file.name;
  const img = document.getElementById('customPreview');
  if (file.type.startsWith('image/')) { img.src = URL.createObjectURL(file); img.style.display = 'block'; } else { img.style.display = 'none'; }
}
