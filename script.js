// ===== DARK / LIGHT THEME =====
const checkbox = document.getElementById('theme-checkbox');
const html = document.documentElement;

const saved = localStorage.getItem('sarjas-theme');
if (saved === 'light') {
  html.setAttribute('data-theme', 'light');
  checkbox.checked = true;
}
checkbox.addEventListener('change', () => {
  if (checkbox.checked) {
    html.setAttribute('data-theme', 'light');
    localStorage.setItem('sarjas-theme', 'light');
  } else {
    html.removeAttribute('data-theme');
    localStorage.setItem('sarjas-theme', 'dark');
  }
});

// ===== CAROUSELS =====
function initCarousel(id, trackId, getCardWidth) {
  const track   = document.getElementById(trackId);
  const prevBtn = document.getElementById(id + '-prev');
  const nextBtn = document.getElementById(id + '-next');
  if (!track || !prevBtn || !nextBtn) return;

  let currentIndex = 0;

  function update() {
    if (!track.parentElement) return;
    const cards = Array.from(track.children);
    if (!cards.length) return;
    const cardWidth = getCardWidth ? getCardWidth() : cards[0].offsetWidth;
    const gap = parseInt(getComputedStyle(track).gap) || 14;
    const cardTotal = cardWidth + gap;
    const containerWidth = track.parentElement.clientWidth;
    const visibleCount = Math.floor((containerWidth + gap) / cardTotal);
    const maxIndex = Math.max(0, cards.length - visibleCount);
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    track.style.transform = `translateX(-${currentIndex * cardTotal}px)`;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex >= maxIndex;
  }

  function slide(dir) {
    const cards = Array.from(track.children);
    if (!cards.length) return;
    const cardWidth = getCardWidth ? getCardWidth() : cards[0].offsetWidth;
    const gap = parseInt(getComputedStyle(track).gap) || 14;
    const cardTotal = cardWidth + gap;
    const visibleCount = Math.floor((track.parentElement.clientWidth + gap) / cardTotal);
    const maxIndex = Math.max(0, cards.length - visibleCount);
    const newIndex = currentIndex + dir;
    if (newIndex >= 0 && newIndex <= maxIndex) { currentIndex = newIndex; update(); }
  }

  prevBtn.onclick = () => slide(-1);
  nextBtn.onclick = () => slide(1);
  window.addEventListener('resize', update);
  update();
}

initCarousel('top',  'top-track',  () => { const c = document.querySelector('#top-track .film-card');  return c ? c.offsetWidth : 148; });
initCarousel('orig', 'orig-track', () => { const c = document.querySelector('#orig-track .wide-card'); return c ? c.offsetWidth : 260; });
initCarousel('com',  'com-track',  () => { const c = document.querySelector('#com-track .film-card');  return c ? c.offsetWidth : 148; });

// ===== MODAL: LOGIN & REGISTER =====
const ACCOUNTS = {
  'admin': { password: 'admin123', role: 'Администратор' },
  'user':  { password: 'user123',  role: 'Пользователь'  },
};

const overlay      = document.getElementById('modal-overlay');
const loginBtn     = document.getElementById('login-btn');
const modalClose   = document.getElementById('modal-close');
const formView     = document.getElementById('view-login');
const registerView = document.getElementById('view-register');
const loggedView   = document.getElementById('view-logged');

const inputLogin   = document.getElementById('input-login');
const inputPass    = document.getElementById('input-password');
const loginError   = document.getElementById('login-error');

const goRegister   = document.getElementById('go-register');
const goLogin      = document.getElementById('go-login');
const regName      = document.getElementById('reg-name');
const regLogin     = document.getElementById('reg-login');
const regPass      = document.getElementById('reg-password');
const regPass2     = document.getElementById('reg-password2');
const regError     = document.getElementById('reg-error');

const loggedName   = document.getElementById('logged-name');
const loggedRole   = document.getElementById('logged-role');

let currentUser = null;

function showView(view) {
  [formView, registerView, loggedView].forEach(v => { if(v) v.style.display = 'none'; });
  if (view) view.style.display = '';
}

function openModal() {
  overlay.classList.add('open');
  if (currentUser) {
    showView(loggedView);
  } else {
    showView(formView);
    setTimeout(() => inputLogin && inputLogin.focus(), 100);
  }
}

function closeModal() {
  overlay.classList.remove('open');
  if (loginError) loginError.textContent = '';
  if (regError)   regError.textContent   = '';
}

function doLogin() {
  const login = inputLogin.value.trim();
  const pass  = inputPass.value;
  if (!login || !pass) { loginError.textContent = 'Заполните все поля'; return; }
  const acc = ACCOUNTS[login];
  if (!acc || acc.password !== pass) {
    loginError.textContent = 'Неверный логин или пароль';
    inputPass.value = '';
    return;
  }
  currentUser = { login, role: acc.role };
  loginBtn.textContent = login;
  loggedName.textContent = login;
  loggedRole.textContent = acc.role;
  loginError.textContent = '';
  showView(loggedView);
}

function doRegister() {
  const name  = regName.value.trim();
  const login = regLogin.value.trim();
  const pass  = regPass.value;
  const pass2 = regPass2.value;
  if (!name || !login || !pass || !pass2) { regError.textContent = 'Заполните все поля'; return; }
  if (login.length < 3)  { regError.textContent = 'Логин — минимум 3 символа'; return; }
  if (pass.length < 4)   { regError.textContent = 'Пароль — минимум 4 символа'; return; }
  if (pass !== pass2)    { regError.textContent = 'Пароли не совпадают'; return; }
  if (ACCOUNTS[login])   { regError.textContent = 'Этот логин уже занят'; return; }
  ACCOUNTS[login] = { password: pass, role: 'Пользователь' };
  currentUser = { login, role: 'Пользователь' };
  loginBtn.textContent = login;
  loggedName.textContent = login;
  loggedRole.textContent = 'Пользователь';
  regError.textContent = '';
  showView(loggedView);
}

function doLogout() {
  currentUser = null;
  loginBtn.textContent = 'Войти';
  inputLogin.value = ''; inputPass.value = '';
  regName.value = ''; regLogin.value = ''; regPass.value = ''; regPass2.value = '';
  closeModal();
}

// Events
if (loginBtn)   loginBtn.addEventListener('click', openModal);
if (modalClose) modalClose.addEventListener('click', closeModal);
if (overlay)    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

document.getElementById('btn-login').addEventListener('click', doLogin);
document.getElementById('btn-register').addEventListener('click', doRegister);
document.getElementById('btn-logout').addEventListener('click', doLogout);

goRegister.addEventListener('click', () => { loginError.textContent = ''; showView(registerView); setTimeout(() => regName.focus(), 100); });
goLogin.addEventListener('click',    () => { regError.textContent = '';   showView(formView);     setTimeout(() => inputLogin.focus(), 100); });

inputLogin.addEventListener('keydown',  e => { if (e.key === 'Enter') inputPass.focus(); });
inputPass.addEventListener('keydown',   e => { if (e.key === 'Enter') doLogin(); });
regName.addEventListener('keydown',     e => { if (e.key === 'Enter') regLogin.focus(); });
regLogin.addEventListener('keydown',    e => { if (e.key === 'Enter') regPass.focus(); });
regPass.addEventListener('keydown',     e => { if (e.key === 'Enter') regPass2.focus(); });
regPass2.addEventListener('keydown',    e => { if (e.key === 'Enter') doRegister(); });
