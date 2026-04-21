// ── State ──────────────────────────────────────────────
const state = {
  dark: false,
  anonOn: true,
  urgency: 'low',
  mood: null,
  streak: 5,
  voted: {},
  reactions: {},
  charCount: 0,
  currentFilter: 'all',
};

// ── Poll Vote ──────────────────────────────────────────
function votePoll(el, pct) {
  el.style.background = 'var(--blue-light)';
  el.querySelector('span').style.color = 'var(--blue)';
  showToast('📊 Vote recorded! ' + pct + '% agree');
}

// ── Clear Notifications ────────────────────────────────
function clearNotifs() {
  document.querySelectorAll('.notif-item.unread').forEach(n => n.classList.remove('unread'));
  document.querySelectorAll('.notif-badge').forEach(b => b.style.display = 'none');
  showToast('✅ All notifications cleared');
}


// ── Navigation ──────────────────────────────────────────
let currentScreen = 'screen-splash';

function goTo(id, back = false) {
  const current = document.getElementById(currentScreen);
  const next = document.getElementById(id);
  if (!next || id === currentScreen) return;

  current.classList.remove('active');
  next.classList.add('active');

  next.querySelectorAll('.screen-body, .screen-body *').forEach(el => {
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = '';
  });

  const anim = back ? 'slide-back-in' : 'slide-in';
  next.classList.add(anim);
  setTimeout(() => next.classList.remove(anim), 400);

  currentScreen = id;
  updateNav(id);
}

function updateNav(id) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const map = {
    'screen-home': 'nav-home',
    'screen-feed': 'nav-feed',
    'screen-ask': 'nav-ask',
    'screen-profile': 'nav-profile',
  };
  if (map[id]) document.getElementById(map[id])?.classList.add('active');
}

// ── Splash ─────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => goTo('screen-home'), 2800);
});

// ── Dark Mode ──────────────────────────────────────────
function toggleDark() {
  state.dark = !state.dark;
  document.body.classList.toggle('dark', state.dark);
  document.getElementById('dark-icon').textContent = state.dark ? '☀️' : '🌙';
}

// ── Anonymous Toggle ───────────────────────────────────
function toggleAnon() {
  state.anonOn = !state.anonOn;
  const t = document.getElementById('anonToggle');
  t.classList.toggle('off', !state.anonOn);
  showToast(state.anonOn ? '🕶️ Anonymous mode ON' : '👤 Posting as yourself');
}

// ── Mood Picker ────────────────────────────────────────
function pickMood(el, mood) {
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  state.mood = mood;
}

// ── Urgency ────────────────────────────────────────────
function setUrgency(el, val) {
  document.querySelectorAll('.urg-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  state.urgency = val;
}

// ── Char Counter ───────────────────────────────────────
function updateChar(el) {
  const len = el.value.length;
  const counter = document.getElementById('char-counter');
  if (counter) {
    counter.textContent = `${len} / 300`;
    counter.style.color = len > 280 ? '#ef4444' : 'var(--muted)';
  }
}

// ── Filter Chips ───────────────────────────────────────
function setFilter(el, val) {
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  state.currentFilter = val;
  renderFeed(val);
}

// ── Questions Data ─────────────────────────────────────
const questions = [
  { id:1, text:'Why does the sky appear blue during the day but orange at sunset?', votes:42, tag:'science', answered:true, asked:38, avatar:'🦊' },
  { id:2, text:'How does photosynthesis convert sunlight into energy for plants?', votes:31, tag:'science', answered:true, asked:26, avatar:'🐧' },
  { id:3, text:'What is the difference between speed and velocity in physics?', votes:25, tag:'science', answered:false, asked:20, avatar:'🦁' },
  { id:4, text:'Can you explain the Pythagorean theorem with a real-world example?', votes:18, tag:'math', answered:true, asked:14, avatar:'🐨' },
  { id:5, text:'What caused World War I? Was it really just one event?', votes:14, tag:'history', answered:false, asked:11, avatar:'🦄' },
  { id:6, text:'How do I find the area under a curve without calculus?', votes:9, tag:'math', answered:false, asked:7, avatar:'🐙' },
];

function renderFeed(filter) {
  const container = document.getElementById('feed-list');
  if (!container) return;
  let list = [...questions];
  if (filter === 'answered') list = list.filter(q => q.answered);
  if (filter === 'unanswered') list = list.filter(q => !q.answered);
  if (filter === 'trending') list = list.sort((a,b) => b.votes - a.votes).slice(0,3);

  container.innerHTML = list.map(q => `
    <div class="q-card" onclick="openAnswer(${q.id})">
      <div class="q-meta">
        <div class="anon-avatar" style="background:var(--blue-light)">${q.avatar}</div>
        <span class="q-author">Anonymous · ${q.tag}</span>
        <span class="q-status ${q.answered ? 'status-answered' : 'status-pending'}">${q.answered ? '✓ Answered' : '⏳ Pending'}</span>
      </div>
      <p class="q-text">${q.text}</p>
      <p class="also-asked"><b>${q.asked}</b> students also asked this</p>
      <div class="card-actions">
        <button class="upvote-btn ${state.voted[q.id] ? 'voted' : ''}" onclick="upvote(event,${q.id},this)">
          ⬆️ ${state.voted[q.id] ? q.votes + 1 : q.votes}
        </button>
        <button class="view-btn">View Answer →</button>
      </div>
    </div>
  `).join('');
}

function upvote(e, id, btn) {
  e.stopPropagation();
  if (state.voted[id]) return;
  state.voted[id] = true;
  const q = questions.find(q => q.id === id);
  btn.classList.add('voted');
  btn.textContent = `⬆️ ${q.votes + 1}`;
  btn.style.animation = 'bounceIn 0.3s ease';
  showToast('⬆️ Upvoted!');
}

// ── Open Answer ────────────────────────────────────────
function openAnswer(id) {
  const q = questions.find(q => q.id === id) || questions[0];
  const qEl = document.getElementById('answer-question');
  if (qEl) qEl.textContent = q.text;
  goTo('screen-answer');
}

// ── Submit Question ────────────────────────────────────
function submitQuestion() {
  const ta = document.getElementById('question-input');
  if (!ta || ta.value.trim().length < 5) {
    showToast('❗ Please type at least 5 characters');
    ta?.style && (ta.style.borderColor = '#ef4444');
    return;
  }
  ta.style.borderColor = '';

  // Add to feed
  questions.unshift({
    id: Date.now(), text: ta.value.trim(),
    votes:0, tag:'general', answered:false, asked:0, avatar:'🐸'
  });
  ta.value = '';
  document.getElementById('char-counter').textContent = '0 / 300';

  showToast('🚀 Question posted anonymously!');
  setTimeout(() => { goTo('screen-feed'); renderFeed('all'); }, 800);
}

// ── Reaction ───────────────────────────────────────────
function react(el, type) {
  document.querySelectorAll('.reaction-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  if (!state.reactions[type]) {
    state.reactions[type] = true;
    showToast(type === 'helpful' ? '🎉 Marked as helpful!' : '🔖 Bookmarked!');
    if (type === 'helpful') launchConfetti();
  }
}

// ── Helped ─────────────────────────────────────────────
function markHelped() {
  showToast('✅ Glad it helped! Keep learning 🌟');
  launchConfetti();
}

// ── Confetti ───────────────────────────────────────────
function launchConfetti() {
  const colors = ['#4A90D9','#34c77b','#f59e0b','#ef4444','#7c5cbf','#fff'];
  const phone = document.querySelector('.phone');
  for (let i = 0; i < 30; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left:${Math.random()*380}px;
      top:${100 + Math.random()*100}px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      transform:rotate(${Math.random()*360}deg);
      animation-delay:${Math.random()*0.4}s;
      animation-duration:${0.8 + Math.random()*0.6}s;
    `;
    phone.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

// ── Search ─────────────────────────────────────────────
function searchQuestions(val) {
  const container = document.getElementById('feed-list');
  if (!container) return;
  const filtered = val.length > 1
    ? questions.filter(q => q.text.toLowerCase().includes(val.toLowerCase()))
    : questions;

  container.innerHTML = filtered.length
    ? filtered.map(q => `
      <div class="q-card" onclick="openAnswer(${q.id})">
        <div class="q-meta">
          <div class="anon-avatar" style="background:var(--blue-light)">${q.avatar}</div>
          <span class="q-author">Anonymous · ${q.tag}</span>
          <span class="q-status ${q.answered ? 'status-answered' : 'status-pending'}">${q.answered ? '✓ Answered' : '⏳ Pending'}</span>
        </div>
        <p class="q-text">${q.text}</p>
        <p class="also-asked"><b>${q.asked}</b> students also asked this</p>
        <div class="card-actions">
          <button class="upvote-btn" onclick="upvote(event,${q.id},this)">⬆️ ${q.votes}</button>
          <button class="view-btn">View Answer →</button>
        </div>
      </div>`).join('')
    : `<div class="empty-state"><div class="ei">🔍</div><h3>No results found</h3><p>Try different keywords or ask it yourself!</p></div>`;
}

// ── Toast ──────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ── Init Feed on load ──────────────────────────────────
setTimeout(() => renderFeed('all'), 100);
