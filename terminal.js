// Terminal animado: digitação, troca linux/mac e comandos das seções.
{
const $ = id => document.getElementById(id);
const term = $('term'), typed = $('typed'), out = $('out'), pauseBtn = $('pause');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let motionChoice = null;
try { motionChoice = localStorage.getItem('portfolio-motion'); } catch (e) {}
const calm = motionChoice === 'off' || (motionChoice !== 'on' && motionQuery.matches);
const wait = ms => new Promise(r => setTimeout(r, ms));

// Para trocar os comandos, edite esta lista: [comando, resposta]
const demos = [
  ['ls ~/projetos', 'PSA-Intelligence  Cockpit  TechWatch  AgentNexus']
];

const prompts = {
  linux: '<span class="u">alan@soares</span>:<span class="p">~</span>$',
  mac: '<span class="u">alan@mac</span> <span class="p">~</span> %'
};
const titles = { linux: 'alan@soares: ~', mac: 'alan — zsh' };
function setOS(os) {
  term.dataset.os = os;
  term.querySelectorAll('.ps').forEach(e => { e.innerHTML = prompts[os]; });
  term.querySelector('.term-title').textContent = titles[os];
  term.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === os));
  try { localStorage.setItem('terminal-os', os); } catch (e) {}
}
term.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => setOS(b.dataset.set)));
let saved = null;
try { saved = localStorage.getItem('terminal-os'); } catch (e) {}
if (saved === 'mac') setOS('mac');

let paused = false, visible = true;
let started = false;
const root = document.documentElement;
if (calm) root.classList.add('motion-disabled');
else if (motionChoice === 'on') root.classList.add('motion-enabled');
const ready = async () => { while (paused || !visible) await wait(200); };
async function type(el, text, speed) {
  for (let i = 1; i <= text.length; i++) {
    await ready();
    el.textContent = text.slice(0, i);
    await wait(speed + Math.random() * speed);
  }
}

pauseBtn.hidden = false;
pauseBtn.textContent = calm ? 'ativar animações' : 'pausar animações';
pauseBtn.setAttribute('aria-pressed', String(!calm));
pauseBtn.addEventListener('click', () => {
  const enable = !started || paused;
  paused = !enable;
  root.classList.toggle('motion-enabled', enable);
  root.classList.remove('motion-disabled');
  document.body.classList.toggle('paused', !enable);
  pauseBtn.textContent = enable ? 'pausar animações' : 'ativar animações';
  pauseBtn.setAttribute('aria-pressed', String(enable));
  try { localStorage.setItem('portfolio-motion', enable ? 'on' : 'off'); } catch (e) {}
  if (enable && !started) startAnimations();
});

if (calm) {
  typed.textContent = demos[0][0];
  out.textContent = demos[0][1];
} else startAnimations();

function startAnimations() {
  if (started) return;
  started = true;
  (async () => {
    typed.textContent = ''; out.textContent = '';
    const rows = [...term.querySelectorAll('.fetch dt, .fetch dd')];
    rows.forEach(e => e.classList.add('off'));
    term.classList.add('booting');
    await type($('boot'), 'neofetch', 70);
    await wait(250);
    for (let i = 0; i < rows.length; i += 2) {
      rows[i].classList.remove('off'); rows[i + 1].classList.remove('off');
      await wait(170);
    }
    term.classList.remove('booting');
    for (let n = 0; ; n = (n + 1) % demos.length) {
      typed.textContent = ''; out.textContent = '';
      await wait(500);
      await type(typed, demos[n][0], 55);
      await wait(300);
      out.textContent = demos[n][1];
      await wait(2800);
      await ready();
    }
  })();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; }).observe(term);
    const once = new IntersectionObserver(es => es.forEach(async e => {
      if (!e.isIntersecting) return;
      once.unobserve(e.target);
      const p = e.target, node = p.lastChild;
      if (!node || node.nodeType !== Node.TEXT_NODE) return;
      const full = node.data;
      p.style.minHeight = p.offsetHeight + 'px';
      p.classList.add('typing');
      for (let i = 2; i <= full.length; i++) {
        while (paused) await wait(200);
        node.data = full.slice(0, i); await wait(45);
      }
      await wait(1600);
      p.classList.remove('typing');
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.prompt').forEach(p => once.observe(p));
  }
}
}
