(function () {
  // 0. Barra de progreso de lectura (Ficha 7)
  const progressBar = document.querySelector('[data-reading-progress]');
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const footer = document.querySelector('.s-footer');
      const footerHeight = footer ? footer.offsetHeight : 0;
      const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight - footerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / total));
      progressBar.style.transform = `scaleX(${ratio})`;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();
  }

  // 1. Protección básica anti-bot para enlaces de contacto (evita correo en texto plano en HTML)
  const contactNodes = Array.from(document.querySelectorAll('[data-contact-u][data-contact-d]'));
  contactNodes.forEach((el) => {
    const u = el.getAttribute('data-contact-u');
    const d = el.getAttribute('data-contact-d');
    const subj = el.getAttribute('data-contact-s') || '';
    if (!u || !d) return;
    const addr = `${u}@${d}`;
    const href = subj ? `mailto:${addr}?subject=${encodeURIComponent(subj)}` : `mailto:${addr}`;
    el.setAttribute('href', href);
    if (el.hasAttribute('data-contact-text')) {
      el.textContent = addr;
    }
  });

  // 2. Lógica de la galerada interactiva (#demo)
  const proseEl = document.querySelector('[data-demo-prose]');
  const panelEl = document.querySelector('[data-demo-inspector]');
  const modeBtns = Array.from(document.querySelectorAll('[data-demo-mode]'));
  if (!proseEl || !panelEl || modeBtns.length === 0) return;

  const DATA = {
    folio: {
      a: {
        tag: 'FolioCrítico · Adverbios en -mente',
        title: 'Dos adverbios seguidos frenan el arranque',
        body: 'Acumular «silenciosamente» y «profundamente» en la misma frase resta tensión al inicio del capítulo. Un verbo preciso transmite más fuerza sin explicar la emoción.',
        m1: ['Densidad -mente', '2,4 % (alto)'],
        m2: ['Objetivo novela', '< 0,9 %'],
        rewrites: [
          {
            label: 'Opción directa',
            text: 'La lluvia golpeaba la pizarra mientras Anselmo vigilaba la puerta del café.',
          },
          {
            label: 'Opción atmosférica',
            text: 'La lluvia caía sobre la pizarra con insistencia de funcionario; dentro, Anselmo no quitaba ojo a la puerta.',
          },
        ],
      },
      b: {
        tag: 'FolioCrítico · Raya de diálogo',
        title: 'Guion corto y acotación redundante',
        body: 'El borrador usa guion corto (-) en vez de raya editorial (—) y repite «dijo en voz baja» cuando el contexto ya marca el susurro.',
        m1: ['Tipografía RAE', 'Raya —'],
        m2: ['En el taller', '1 clic'],
        rewrites: [
          {
            label: 'Con raya editorial',
            text: '—Si ese hombre vuelve a mirar el reloj —murmuró Anselmo—, pido otro anís.',
          },
        ],
      },
    },
    detectame: {
      c: {
        tag: 'Detectame · Giro de IA (4,8× sobre base humana)',
        title: '«Tejiendo un tapiz» y «cabe destacar»',
        body: 'Ambas fórmulas aparecen casi cinco veces más en prosa generada por modelos que en novela española anterior a 2022. Detectame nunca cambia tu texto: propone salidas humanas.',
        m1: ['Frecuencia en IA', '4,8× humana'],
        m2: ['Percentil humano', 'p98 (alerta)'],
        rewrites: [
          {
            label: 'Propuesta 1 · Seca',
            text: 'La lluvia caía sin ganas sobre los tejados de pizarra. Aquella tarde de noviembre no pintaba bien.',
          },
          {
            label: 'Propuesta 2 · Irónica',
            text: 'Llovía sobre la pizarra con una constancia casi administrativa. Nadie esperaba una inspección a esas horas.',
          },
        ],
      },
      d: {
        tag: 'Detectame · Estilo propio respetado',
        title: 'Frase irónica reconocida como humana',
        body: 'La comparación con una inspección de Hacienda encaja en el percentil normal de novela española. Detectame no confunde la ironía con escritura automática.',
        m1: ['Señal de IA', 'Menos del 1 %'],
        m2: ['Veredicto', 'Voz humana'],
        rewrites: [],
      },
    },
  };

  let mode = 'folio';
  let activeKey = 'a';
  const applied = {};

  function renderProse() {
    if (mode === 'folio') {
      const tA =
        applied.a ||
        'La lluvia caía silenciosamente sobre los tejados mientras Anselmo observaba profundamente la puerta del café.';
      const tB =
        applied.b ||
        '-Si ese hombre vuelve a mirar el reloj -dijo Anselmo en voz baja-, pido otro anís.';
      proseEl.innerHTML =
        `<p><button type="button" class="demo-mark ${applied.a ? 'demo-mark--fixed' : ''}" data-k="a" aria-current="${activeKey === 'a'}">${tA}</button> Al fondo de la barra, el camarero secaba la misma copa por tercera vez.</p>` +
        `<p><button type="button" class="demo-mark ${applied.b ? 'demo-mark--fixed' : ''}" data-k="b" aria-current="${activeKey === 'b'}">${tB}</button></p>`;
    } else {
      const tC =
        applied.c ||
        'La lluvia caía sobre los tejados de pizarra, tejiendo un tapiz de melancolía; cabe destacar que aquella tarde de noviembre no era una tarde cualquiera.';
      const tD =
        'En el fondo de la barra, el camarero miraba el reloj como quien espera una inspección de Hacienda con retraso.';
      proseEl.innerHTML =
        `<p><button type="button" class="demo-mark ${applied.c ? 'demo-mark--fixed' : 'demo-mark--ai'}" data-k="c" aria-current="${activeKey === 'c'}">${tC}</button></p>` +
        `<p><button type="button" class="demo-mark demo-mark--fixed" data-k="d" aria-current="${activeKey === 'd'}">${tD}</button></p>`;
    }
    proseEl.querySelectorAll('[data-k]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKey = btn.dataset.k;
        renderProse();
        renderPanel();
      });
    });
  }

  function renderPanel() {
    const item = DATA[mode][activeKey];
    if (!item) return;
    const rw = item.rewrites.length
      ? item.rewrites
          .map(
            (r, i) =>
              `<button type="button" class="demo-rewrite" data-r="${i}"><small>${r.label} · Pulsar para aplicar</small>${r.text}</button>`
          )
          .join('')
      : `<p><strong>Sin cambios necesarios.</strong> El fragmento conserva tu voz humana.</p>`;
    panelEl.innerHTML = `
      <div class="text-pretitle">${item.tag}</div>
      <h4>${item.title}</h4>
      <p>${item.body}</p>
      <div class="demo-metrics">
        <div class="demo-metric"><span>${item.m1[0]}</span><strong>${item.m1[1]}</strong></div>
        <div class="demo-metric"><span>${item.m2[0]}</span><strong>${item.m2[1]}</strong></div>
      </div>
      ${rw}
      <button type="button" class="btn btn--small" data-reset style="margin-top:1.2rem;">Restaurar texto</button>
    `;
    panelEl.querySelectorAll('[data-r]').forEach((b) => {
      b.addEventListener('click', () => {
        applied[activeKey] = item.rewrites[Number(b.dataset.r)].text;
        renderProse();
      });
    });
    const rst = panelEl.querySelector('[data-reset]');
    if (rst) {
      rst.addEventListener('click', () => {
        delete applied.a;
        delete applied.b;
        delete applied.c;
        renderProse();
      });
    }
  }

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      mode = b.dataset.demoMode;
      activeKey = mode === 'folio' ? 'a' : 'c';
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderProse();
      renderPanel();
    });
  });

  renderProse();
  renderPanel();
})();
