// Filtro de projetos
const chips = document.querySelectorAll('.chip[data-filter]');
const projects = document.querySelectorAll('.project');
chips.forEach(chip => chip.addEventListener('click', () => {
  const f = chip.dataset.filter;
  chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
  const aplicar = () => projects.forEach(p => p.hidden = f !== 'all' && !p.dataset.cat.split(' ').includes(f));
  projects.forEach((p, i) => p.style.viewTransitionName = 'projeto' + i);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !calmo) document.startViewTransition(aplicar); else aplicar();
}));

// Menu no celular
const btn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav nav');
const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

document.getElementById('year').textContent = new Date().getFullYear();

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Relevo: curvas de nível que reagem ao mouse
const canvas = document.getElementById('relevo');
const ctx = canvas.getContext('2d');
let larg = 0, alt = 0, mx = -999, my = -999, visivel = true;
function medir() {
  const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  larg = r.width; alt = r.height;
  canvas.width = larg * d; canvas.height = alt * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
function desenhar(t) {
  ctx.clearRect(0, 0, larg, alt);
  for (let base = 20, i = 0; base < alt + 40; base += 34, i++) {
    ctx.beginPath();
    for (let x = 0; x <= larg + 12; x += 12) {
      const dist = Math.hypot(x - mx, base - my);
      const y = base
        + Math.sin(x * 0.006 + t * 0.0004 + i * 0.45) * 22
        + Math.sin(x * 0.015 - t * 0.0003 + i) * 8
        - Math.max(0, 1 - dist / 180) * 34;
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = i % 5 === 2 ? 'rgba(94,234,212,.45)' : 'rgba(129,140,248,.22)';
    ctx.stroke();
  }
}
function quadro(t) { if (visivel) desenhar(t); requestAnimationFrame(quadro); }
medir();
addEventListener('resize', () => { medir(); desenhar(0); });
if (calmo) desenhar(0); else requestAnimationFrame(quadro);
new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(canvas);
canvas.parentElement.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
});
canvas.parentElement.addEventListener('pointerleave', () => mx = my = -999);

// Terminal
const out = document.querySelector('.term-out');
const form = document.querySelector('.term form');
const input = form.querySelector('input');
const ir = id => () => { document.getElementById(id).scrollIntoView(); return 'Abrindo ' + id + '...'; };
const comandos = {
  ajuda: () => 'Comandos: sobre, skills, projetos, trajetoria, contato, limpar',
  sobre: () => 'Paulo César, 22 anos, Campos Gerais (MG).\nProgramo desde os 15. Comecei com Lua.',
  skills: () => 'código    Python, Flask, Node.js, JavaScript, SQL\nhardware  ESP32, IoT\ndesign    interfaces e páginas responsivas\nmídia     foto, vídeo, edição, redes sociais',
  projetos: ir('projetos'),
  trajetoria: ir('trajetoria'),
  contato: () => 'e-mail    paulocesarafcg@gmail.com\nwhatsapp  (35) 99943-5756\ngithub    PaulinhoProjects',
  limpar: () => { out.textContent = ''; return ''; }
};
function linha(texto, classe) {
  const el = document.createElement('div');
  if (classe) el.className = classe;
  el.textContent = texto;
  out.appendChild(el);
  out.scrollTop = out.scrollHeight;
  return el;
}
let interagiu = false;
function rodar(texto) {
  interagiu = true;
  const nome = texto.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (!nome) return;
  linha('$ ' + nome, 'cmd');
  const resposta = Object.hasOwn(comandos, nome) ? comandos[nome]() : 'Comando não encontrado. Digite "ajuda".';
  if (resposta) linha(resposta);
}
form.addEventListener('submit', e => { e.preventDefault(); rodar(input.value); input.value = ''; });
document.querySelectorAll('.term-keys button').forEach(b => b.addEventListener('click', () => rodar(b.textContent)));
(async () => {
  const pausa = ms => new Promise(r => setTimeout(r, calmo ? 0 : ms));
  for (const nome of ['sobre', 'skills']) {
    const el = linha('$ ', 'cmd');
    for (const letra of nome) { if (interagiu) return el.remove(); el.textContent += letra; await pausa(90); }
    await pausa(250);
    if (interagiu) return;
    linha(comandos[nome]());
    await pausa(600);
    if (interagiu) return;
  }
  linha('Sua vez: digite "ajuda" ou toque em um comando.');
})();

// Entrada ao rolar
const observador = new IntersectionObserver(lista => lista.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('visto');
  observador.unobserve(e.target);
}), { threshold: 0.15 });
document.querySelectorAll('.project, .skill, .path li, .contact').forEach(el => {
  el.classList.add('rv'); observador.observe(el);
});

// Barra de progresso e menu da seção atual
const barra = document.querySelector('.progress');
const links = [...document.querySelectorAll('.nav nav a')];
function rolagem() {
  const total = document.documentElement.scrollHeight - innerHeight;
  barra.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;
  let atual = null;
  links.forEach(a => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 2) atual = a; });
  links.forEach(a => a.classList.toggle('atual', a === atual));
}
addEventListener('scroll', rolagem, { passive: true });
rolagem();

// Galeria ampliada
const todas = [...document.querySelectorAll('.foto img')];
let fotos = todas;
const luz = document.querySelector('.luz');
let atualFoto = 0;
function mostrar(i) {
  atualFoto = (i + fotos.length) % fotos.length;
  const nova = fotos[atualFoto].cloneNode();
  nova.removeAttribute('width'); nova.removeAttribute('height'); nova.loading = 'eager';
  luz.querySelector('img').replaceWith(nova);
}
todas.forEach(img => img.parentElement.addEventListener('click', () => { mostrar(fotos.indexOf(img)); luz.showModal(); }));
luz.querySelectorAll('[data-passo]').forEach(b => b.addEventListener('click', () => mostrar(atualFoto + Number(b.dataset.passo))));
luz.querySelector('[data-fechar]').addEventListener('click', () => luz.close());
luz.addEventListener('click', e => { if (e.target === luz) luz.close(); });
luz.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') mostrar(atualFoto + 1);
  if (e.key === 'ArrowLeft') mostrar(atualFoto - 1);
});
document.querySelectorAll('.foto').forEach(el => { el.classList.add('rv'); observador.observe(el); });

// Frase que se digita na abertura
const alvo = document.getElementById('typed');
const frases = ['software', 'projetos eletrônicos', 'fotos e vídeos', 'imagens com drone', 'design', 'marketing'];
if (!calmo) {
  let f = 0, n = frases[0].length, apagando = true;
  const passo = () => {
    n += apagando ? -1 : 1;
    alvo.textContent = frases[f].slice(0, n);
    let espera = apagando ? 40 : 80;
    if (apagando && n === 0) { apagando = false; f = (f + 1) % frases.length; }
    else if (!apagando && n === frases[f].length) { apagando = true; espera = 1500; }
    setTimeout(passo, espera);
  };
  setTimeout(passo, 1800);
}

// Abas da galeria
const abas = document.querySelectorAll('[data-aba]');
function abrirAba(g) {
  abas.forEach(b => b.setAttribute('aria-pressed', b.dataset.aba === g));
  todas.forEach(img => img.parentElement.hidden = img.parentElement.dataset.g !== g);
  fotos = todas.filter(img => !img.parentElement.hidden);
  document.querySelector('.galeria').dataset.atual = g;
}
abas.forEach(b => b.addEventListener('click', () => abrirAba(b.dataset.aba)));
abrirAba('drone');
