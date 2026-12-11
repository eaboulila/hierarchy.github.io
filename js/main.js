/* AI Hierarchy — shared interactions. No external dependencies. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const safeRead = (key, fallback) => {
    try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  };
  const safeWrite = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled. */ }
  };

  // Theme preference
  const root = document.documentElement;
  const themeToggle = $('[data-theme-toggle]');
  const storedTheme = safeRead('aih-theme', 'dark');
  root.dataset.theme = storedTheme === 'light' ? 'light' : 'dark';
  const updateThemeLabel = () => {
    if (!themeToggle) return;
    const light = root.dataset.theme === 'light';
    themeToggle.setAttribute('aria-label', light ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح');
    themeToggle.setAttribute('title', light ? 'الوضع الداكن' : 'الوضع الفاتح');
    themeToggle.replaceChildren();
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('aria-hidden', 'true');
    if (light) {
      const rays = document.createElementNS(svgNS, 'path');
      rays.setAttribute('d', 'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4');
      const sun = document.createElementNS(svgNS, 'circle');
      sun.setAttribute('cx', '12'); sun.setAttribute('cy', '12'); sun.setAttribute('r', '4');
      svg.append(rays, sun);
    } else {
      const moon = document.createElementNS(svgNS, 'path');
      moon.setAttribute('d', 'M20.4 15.2A8.6 8.6 0 0 1 8.8 3.6 8.8 8.8 0 1 0 20.4 15.2Z');
      svg.append(moon);
    }
    themeToggle.append(svg);
  };
  updateThemeLabel();
  themeToggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    safeWrite('aih-theme', root.dataset.theme);
    updateThemeLabel();
  });

  // Mobile navigation
  const menuToggle = $('[data-menu-toggle]');
  const mobileNav = $('[data-mobile-nav]');
  menuToggle?.addEventListener('click', () => {
    const open = mobileNav?.classList.toggle('open') ?? false;
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  $$('.mobile-nav a').forEach(link => link.addEventListener('click', () => {
    mobileNav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  // Mark current navigation item
  const currentPath = location.pathname.split('/').pop() || 'index.html';
  $$('[data-nav] a').forEach(link => {
    const href = (link.getAttribute('href') || '').split('/').pop();
    if (href === currentPath || (currentPath === '' && href === 'index.html')) link.setAttribute('aria-current', 'page');
  });

  // Reading progress bar
  const progressBar = $('[data-reading-progress]');
  const updateReadingProgress = () => {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
  };
  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  updateReadingProgress();

  // Search overlay — static site content only
  const searchPanel = $('[data-search-panel]');
  const searchInput = $('[data-search-input]');
  const searchResults = $('[data-search-results]');
  const inPagesFolder = location.pathname.split('/').includes('pages');
  const searchPagePrefix = inPagesFolder ? '' : 'pages/';
  const searchHomeHref = inPagesFolder ? '../index.html' : 'index.html';
  const searchable = [
    ['مقدمة الذكاء الاصطناعي', searchHomeHref, 'AI • السؤال الرئيس'],
    ['AI: الذكاء الاصطناعي والبرمجة التقليدية', `${searchPagePrefix}ai.html`, 'AI • Rule-based programming'],
    ['ML: التعلم الآلي', `${searchPagePrefix}ml.html`, 'ML • Supervised learning'],
    ['DL: التعلم العميق والشبكات العصبية', `${searchPagePrefix}dl.html`, 'DL • Neural networks'],
    ['المقارنة: البرمجة التقليدية والتعلم الآلي', `${searchPagePrefix}comparison.html`, 'Comparison • Programmer role'],
    ['GenAI: الذكاء التوليدي والهلوسة', `${searchPagePrefix}genai.html`, 'GenAI • Hallucination'],
    ['المراجع العلمية', `${searchPagePrefix}references.html`, 'References • Sources']
  ];
  const openSearch = () => {
    if (!searchPanel) return;
    searchPanel.classList.add('open');
    searchPanel.setAttribute('aria-hidden', 'false');
    searchInput?.focus();
    renderSearch('');
  };
  const closeSearch = () => {
    searchPanel?.classList.remove('open');
    searchPanel?.setAttribute('aria-hidden', 'true');
  };
  const renderSearch = term => {
    if (!searchResults) return;
    const query = term.trim().toLocaleLowerCase('ar');
    const matches = searchable.filter(item => !query || item.join(' ').toLocaleLowerCase('ar').includes(query));
    searchResults.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('p'); empty.className = 'small-note'; empty.textContent = 'لا توجد نتائج مطابقة. جرّب كلمة أخرى.'; searchResults.append(empty); return;
    }
    matches.forEach(([label, href, meta]) => {
      const a = document.createElement('a'); a.className = 'search-result'; a.href = href;
      const title = document.createElement('span'); title.textContent = label;
      const small = document.createElement('small'); small.textContent = meta;
      a.append(title, small); searchResults.append(a);
    });
  };
  $('[data-search-open]')?.addEventListener('click', openSearch);
  $('[data-search-close]')?.addEventListener('click', closeSearch);
  searchInput?.addEventListener('input', () => renderSearch(searchInput.value));
  searchPanel?.addEventListener('click', event => { if (event.target === searchPanel) closeSearch(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSearch(); if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); } });

  // Learning completion — stored only in this browser, with no personal identifiers.
  const pageId = document.body.dataset.pageId;
  const completionKey = 'aih-completed-pages';
  const completeList = safeRead(completionKey, []);
  const completeControl = $('[data-complete-page]');
  const completeLabel = $('[data-complete-label]');
  const syncCompletion = () => {
    if (!completeControl || !pageId) return;
    const done = Array.isArray(safeRead(completionKey, [])) && safeRead(completionKey, []).includes(pageId);
    completeControl.checked = done;
    completeControl.closest('.complete-toggle')?.classList.toggle('done', done);
    if (completeLabel) completeLabel.textContent = done ? 'تم تسجيل إكمال هذا القسم على هذا الجهاز' : 'علّم هذا القسم كمكتمل';
  };
  if (completeControl && pageId) {
    syncCompletion();
    completeControl.addEventListener('change', () => {
      const values = safeRead(completionKey, []);
      const list = Array.isArray(values) ? values.filter(x => typeof x === 'string') : [];
      const next = completeControl.checked ? [...new Set([...list, pageId])] : list.filter(x => x !== pageId);
      safeWrite(completionKey, next); syncCompletion();
    });
  }
  $$('[data-overall-progress]').forEach(el => {
    const done = safeRead(completionKey, []);
    const count = Array.isArray(done) ? done.filter(x => /^(ai|ml|dl|comparison|genai)$/.test(x)).length : 0;
    el.textContent = `${count} / 5`;
    const fill = $('[data-progress-fill]'); if (fill) fill.style.width = `${count * 20}%`;
  });

  // Rule-based spam demonstration — transparent, illustrative rules.
  const ruleForm = $('[data-rule-form]');
  ruleForm?.addEventListener('submit', event => {
    event.preventDefault();
    const sender = $('[name="sender"]', ruleForm)?.value.trim().toLowerCase() || '';
    const blocked = $('[name="blocked"]', ruleForm)?.checked || false;
    const phrase = $('[name="phrase"]', ruleForm)?.checked || false;
    const link = $('[name="link"]', ruleForm)?.checked || false;
    const reasons = [];
    if (blocked || sender.includes('blocked')) reasons.push('المرسل موجود في قائمة الحظر');
    if (phrase) reasons.push('ظهرت عبارة تطابق قاعدة مكتوبة');
    if (link) reasons.push('ظهر نمط رابط اعتبرته القاعدة مشبوهًا');
    const spam = reasons.length > 0;
    const output = $('[data-rule-result]'); if (!output) return;
    output.className = `result-box ${spam ? 'spam' : 'safe'}`;
    const title = document.createElement('strong'); title.textContent = spam ? 'النتيجة: صُنّفت الرسالة كبريد مزعج' : 'النتيجة: لم تطابق الرسالة القواعد المحددة';
    const detail = document.createElement('p'); detail.textContent = spam ? `سبب التصنيف: ${reasons.join('، ')}. هذه نتيجة قواعد المثال فقط، وليست حكمًا حقيقيًا على رسالة.` : 'لم يتحقق أي شرط من الشروط المحددة. هذا لا يثبت أن الرسالة آمنة؛ فقد تفشل القواعد في اكتشاف رسائل مزعجة جديدة.';
    output.replaceChildren(title, detail); output.setAttribute('aria-live', 'polite');
  });

  // Toy ML score demo. Values are manually weighted for teaching, NOT a trained model.
  const mlPanel = $('[data-ml-demo]');
  if (mlPanel) {
    const sliders = $$('input[type="range"]', mlPanel);
    const scoreOutput = $('[data-ml-score]', mlPanel);
    const bar = $('[data-ml-bar]', mlPanel);
    const label = $('[data-ml-label]', mlPanel);
    const update = () => {
      const vals = sliders.map(input => Number(input.value) / 100);
      const score = Math.round((vals[0] * .38 + vals[1] * .34 + vals[2] * .28) * 100);
      sliders.forEach(input => { const output = $(`[data-value-for="${input.id}"]`, mlPanel); if (output) output.textContent = `${input.value}%`; });
      if (scoreOutput) scoreOutput.textContent = `${score}%`;
      if (bar) bar.style.width = `${score}%`;
      if (label) label.textContent = score >= 55 ? 'درجة المثال أعلى من حد القرار التوضيحي؛ يصنّفها العرض كـ Spam.' : 'درجة المثال أقل من حد القرار التوضيحي؛ يصنّفها العرض كـ Not Spam.';
    };
    sliders.forEach(input => input.addEventListener('input', update)); update();
  }

  // Neural network explorer
  const neuronInfo = $('[data-neuron-info]');
  $$('[data-neuron]').forEach(button => button.addEventListener('click', () => {
    $$('[data-neuron]').forEach(node => node.classList.remove('active'));
    button.classList.add('active');
    if (neuronInfo) neuronInfo.textContent = button.dataset.description || 'تم تحديد عنصر من الشبكة العصبية.';
  }));
  $('[data-network-run]')?.addEventListener('click', event => {
    const btn = event.currentTarget;
    const nodes = $$('[data-neuron]');
    if (!nodes.length) return;
    btn.disabled = true;
    nodes.forEach(node => node.classList.remove('active'));
    nodes.forEach((node, index) => window.setTimeout(() => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');
      if (neuronInfo) neuronInfo.textContent = `توضيح بصري: تمر الإشارة عبر ${node.dataset.layer || 'إحدى طبقات'} الشبكة. الحركة لا تدرب نموذجًا فعليًا ولا تحسب أوزانًا حقيقية.`;
      if (index === nodes.length - 1) btn.disabled = false;
    }, index * 370));
  });

  // Tabs
  $$('[data-tabs]').forEach(tabGroup => {
    const tabs = $$('[role="tab"]', tabGroup);
    const panelsRoot = tabGroup.parentElement;
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
      $$('[role="tabpanel"]', panelsRoot).forEach(panel => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
    }));
  });

  // Optional local-only survey. Store anonymous counts only; no personal data is requested.
  const surveyForm = $('[data-survey-form]');
  surveyForm?.addEventListener('submit', event => {
    event.preventDefault();
    const selected = $('input[name="ai-use"]:checked', surveyForm);
    const output = $('[data-survey-result]');
    if (!selected || !output) { if (output) output.textContent = 'اختر إجابة أولًا.'; return; }
    const stats = safeRead('aih-survey-demo', {});
    const next = stats && typeof stats === 'object' ? stats : {};
    next[selected.value] = (Number(next[selected.value]) || 0) + 1;
    safeWrite('aih-survey-demo', next);
    const total = Object.values(next).reduce((sum, val) => sum + (Number(val) || 0), 0);
    output.textContent = `شكرًا لمشاركتك. تم حفظ اختيارك محليًا على هذا الجهاز ضمن ${total} مشاركة تجريبية. لم يتم إرسال البيانات إلى خادم.`;
    output.setAttribute('aria-live', 'polite');
  });

  // Hallucination mini-activity
  $$('[data-hallucination-question]').forEach(question => {
    const feedback = $('[data-hallucination-feedback]', question);
    $$('button[data-answer]', question).forEach(button => button.addEventListener('click', () => {
      const correct = button.dataset.answer === question.dataset.correct;
      $$('button[data-answer]', question).forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', String(b === button)); });
      if (feedback) {
        feedback.className = `feedback ${correct ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${correct ? 'إجابة صحيحة. ' : 'ليست الإجابة الأدق. '} ${question.dataset.explanation || ''}`;
      }
    }));
  });

  // General knowledge quiz
  const quizForm = $('[data-knowledge-quiz]');
  quizForm?.addEventListener('submit', event => {
    event.preventDefault();
    const questions = $$('[data-correct-answer]', quizForm);
    let score = 0; let answered = 0;
    questions.forEach(question => {
      const chosen = $('input[type="radio"]:checked', question);
      const feedback = $('[data-quiz-feedback]', question);
      if (chosen) answered++;
      const correct = chosen && chosen.value === question.dataset.correctAnswer;
      if (correct) score++;
      if (feedback) { feedback.className = `feedback ${correct ? 'correct' : 'incorrect'}`; feedback.textContent = !chosen ? 'لم تختر إجابة.' : correct ? 'صحيح.' : `الإجابة الصحيحة: ${question.dataset.correctLabel || 'راجع الشرح في القسم.'}`; }
    });
    const result = $('[data-quiz-result]', quizForm);
    if (result) result.textContent = `نتيجتك: ${score} من ${questions.length}. أجبت عن ${answered} سؤالًا. راجع التفسيرات ثم حاول مرة أخرى.`;
  });
  $('[data-quiz-reset]')?.addEventListener('click', () => {
    quizForm?.reset();
    $$('[data-quiz-feedback]', quizForm || document).forEach(el => { el.textContent = ''; el.className = 'feedback'; });
    const result = $('[data-quiz-result]', quizForm || document); if (result) result.textContent = '';
  });
})();
