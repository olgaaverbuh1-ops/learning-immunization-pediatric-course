/* ==========================================================================
   לומדים חיסונים בסיעוד — Application Logic, Calculators & 5 Nursing Games
   ========================================================================== */

(function () {
  const DATA = window.IMMUNIZATION_DATA;
  const STORAGE_KEY = 'nursing_immunization_progress_v1';

  const MODULES_META = [
    { id: 'schedule', num: 'יחידה 1', title: 'לוח חיסוני השגרה (2026) ו-RSV', source: '120_LUAH.pdf — ספטמבר 2026 + נספח 1', desc: 'לוח חיסוני הילדות המלא, פיצול שנתוני 2024/2025, כלל 6 השבועות, PCV20 ותרשים RSV סביל.' },
    { id: 'general', num: 'יחידה 2', title: 'הוראות כלליות, מתן וטעויות', source: '150_Klali.pdf + עדכון ינואר 2025 (18498125)', desc: 'סוגי חיסונים, שרשרת קור, אתרי הזרקה, חליפיות, 5 היוצאים מן הכלל במתן SC (כולל Bexsero) ותיעוד.' },
    { id: 'timing', num: 'יחידה 3', title: 'עיתוי, מרווחים ואימונוגלובולינים', source: '160_itui.pdf — עיתוי 1–5', desc: 'תקופת החסד (4 ימים), מרווחי מינימום, מתן בו-זמני, חיסונים חיים וטבלת אימונוגלובולינים/מוצרי דם.' },
    { id: 'catchup', num: 'יחידה 4', title: 'השלמת חיסונים (גיל 0–17)', source: '170_hashlama.pdf — השלמה 1–3', desc: 'אמינות תיעוד, עקרונות השלמה לפי 4 קבוצות גיל, חלונות Rota, HPV ו-Tdap בבית הספר.' },
    { id: 'special', num: 'יחידה 5', title: 'חיסון במצבים מיוחדים', source: '180_mazav.pdf — מצב 1–11', desc: 'הריון והנקה, פגים, אלרגיות, נוירולוגיה, סטרואידים, דיכוי חיסוני, השתלות מח עצם/איברים ו-HIV.' },
    { id: 'anaphylaxis', num: 'יחידה 6', title: 'אנפילקסיס ועזרה ראשונה', source: '190_anaphylaxis.pdf — ספטמבר 2024 + נספחים', desc: 'אבחנה מבדלת (עילפון/חרדה/אלרגיה), מינוני אדרנלין IM, אלגוריתם חירום, ערכה, פינוי ודיווח.' }
  ];

  const GAMES_META = [
    { id: 'escape', badge: '🔑 חדר בריחה', title: 'חדר בריחה: משמרת החירום', desc: '5 מנעולים קליניים תחת טיימר של 15 דקות, רמזים ותעודת סיום אישית להדפסה!', img: 'assets/images/hero-clinic.jpg', imgAlt: 'חדר בריחה קליני במרפאת טיפת חלב', isEscape: true },
    { id: 'clinic', badge: 'משחק 1', title: 'מרפאת טיפת חלב', desc: 'התאימו חיסוני שגרה לפי גיל, שנתון לידה (2024/2025), עונת RSV ואתר ההזרקה.', img: 'assets/images/hero-clinic.jpg', imgAlt: 'מרפאת טיפת חלב' },
    { id: 'triage', badge: 'משחק 2', title: 'טריאז׳ קליני', desc: '12 מקרים אמיתיים: מחסנים, דוחים, מתייעצים או חוזרים על מנה (כולל Bexsero SC).', img: 'assets/images/injection-sites.jpg', imgAlt: 'אתרי הזרקה בילדים' },
    { id: 'anaphylaxis', badge: 'משחק 3', title: 'קוד אנפילקסיס!', desc: 'אבחנה מבדלת לפי מוניטור מדדים + סימולציית החייאה ואדרנלין צעד-אחר-צעד.', img: 'assets/images/anaphylaxis-kit.svg', imgAlt: 'ערכת חירום לאנפילקסיס' },
    { id: 'timing', badge: 'משחק 4', title: 'פאזל התזמון וה-IG', desc: 'תקופת החסד, מרווחי 4 שבועות, השלמות וזמני המתנה ממוצרי דם ואימונוגלובולינים.', img: 'assets/images/rsv-seasons.jpg', imgAlt: 'הגנה חיסונית עונתית לתינוקות' },
    { id: 'sort', badge: 'משחק 5', title: 'מיון תרכיבים ומקרר', desc: 'סיווג מהיר של סוגי חיסונים + ביקורת שרשרת קור ומציאת 5 ליקויים במרפאה.', img: 'assets/images/cold-chain-fridge.jpg', imgAlt: 'מקרר שרשרת הקור לחיסונים' }
  ];

  const BADGES_META = [
    { id: 'reader_3', code: '3/6', title: 'חוקר/ת התדריך', desc: 'סיימתם לקרוא 3 יחידות לימוד' },
    { id: 'reader_6', code: '6/6', title: 'שליטה מלאה בתדריך', desc: 'סיימתם את כל 6 יחידות הלימוד' },
    { id: 'clinic_pro', code: 'ט״ח', title: 'אלוף/ת טיפת חלב', desc: 'השלמתם את משחק מרפאת טיפת חלב' },
    { id: 'triage_pro', code: 'ט״ק', title: 'קלינאי/ת חד/ה', desc: 'עניתם נכון על 8+ מקרי טריאז׳' },
    { id: 'code_hero', code: 'IM', title: 'גיבור/ת קוד אנפילקסיס', desc: 'סיימתם בהצלחה את סימולציית האנפילקסיס' },
    { id: 'fridge_pro', code: '2-8°', title: 'שומר/ת שרשרת הקור', desc: 'זיהיתם נכון את ליקויי מקרר החיסונים' },
    { id: 'escape_master', code: 'ח״ב', title: 'פורץ/ת חדר הבריחה', desc: 'פתחתם את כל 5 המנעולים וברחתם מטיפת חלב' }
  ];

  // State
  let progress = loadProgress();
  let currentView = 'home';
  let currentModule = 'schedule';
  let currentGame = 'clinic';
  let scheduleCohortFilter = 'all';
  let selectedVaxCode = 'PCV20';
  let catchupTab = '0-1';

  // Per-game ephemeral state
  let clinicState = { idx: 0, selectedVax: new Set(), selectedSite: null, submitted: false, score: 0 };
  let triageState = { idx: 0, answered: false, picked: null, score: 0 };
  let anaState = { mode: 'diff', diffIdx: 0, diffAnswered: false, diffPicked: null, codeIdx: 0, codeAnswered: false, codePicked: null, score: 0 };
  let timingState = { idx: 0, answered: false, picked: null, score: 0 };
  let sortState = { mode: 'classify', idx: 0, answered: false, picked: null, score: 0, fridgeFlagged: new Set(), fridgeChecked: false };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          xp: parsed.xp || 0,
          streak: parsed.streak || 0,
          correctTotal: parsed.correctTotal || 0,
          completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
          unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : []
        };
      }
    } catch (e) {}
    return { xp: 0, streak: 0, correctTotal: 0, completedModules: [], unlockedBadges: [] };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
    updateHUD();
  }

  function addScore(isCorrect, points) {
    if (isCorrect) {
      progress.xp += points;
      progress.streak += 1;
      progress.correctTotal += 1;
    } else {
      progress.streak = 0;
    }
    saveProgress();
  }

  function unlockBadge(badgeId) {
    if (!progress.unlockedBadges.includes(badgeId)) {
      progress.unlockedBadges.push(badgeId);
      progress.xp += 25;
      saveProgress();
    }
  }

  window.onEscapeRoomScore = function (isCorrect, points) {
    addScore(isCorrect, points);
  };

  window.onEscapeRoomComplete = function () {
    progress.xp += 100;
    unlockBadge('escape_master');
    saveProgress();
  };

  function toggleModuleDone(modId) {
    const idx = progress.completedModules.indexOf(modId);
    if (idx >= 0) {
      progress.completedModules.splice(idx, 1);
    } else {
      progress.completedModules.push(modId);
      progress.xp += 30;
      if (progress.completedModules.length >= 3) unlockBadge('reader_3');
      if (progress.completedModules.length >= 6) unlockBadge('reader_6');
    }
    saveProgress();
    renderStudySidebar();
    renderStudyModule();
    renderHome();
  }

  function getRank(xp) {
    if (xp >= 450) return 'מומחה/ית תדריך חיסונים';
    if (xp >= 250) return 'אח/ות מוסמך/ת בטיפת חלב';
    if (xp >= 120) return 'סטודנט/ית מתקדם/ת בסיעוד';
    if (xp >= 40) return 'סטודנט/ית בפעולה';
    return 'סטודנט/ית מתחיל/ה';
  }

  function updateHUD() {
    const xpEl = document.getElementById('hud-xp');
    const stEl = document.getElementById('hud-streak');
    if (xpEl) xpEl.textContent = progress.xp;
    if (stEl) stEl.textContent = progress.streak;

    const rankEl = document.getElementById('home-rank');
    const modEl = document.getElementById('home-modules-done');
    const corEl = document.getElementById('home-correct-count');
    const pctEl = document.getElementById('home-progress-pct');
    const fillEl = document.getElementById('home-progress-fill');

    const totalPct = Math.min(100, Math.round(((progress.completedModules.length / 6) * 50) + (Math.min(progress.correctTotal, 25) / 25) * 50));
    if (rankEl) rankEl.textContent = getRank(progress.xp);
    if (modEl) modEl.textContent = `${progress.completedModules.length} / 6`;
    if (corEl) corEl.textContent = progress.correctTotal;
    if (pctEl) pctEl.textContent = `${totalPct}%`;
    if (fillEl) fillEl.style.width = `${totalPct}%`;
  }

  // ==========================================================================
  // Navigation
  // ==========================================================================
  function switchView(viewName) {
    currentView = viewName;
    document.querySelectorAll('.app-view').forEach(el => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (viewName === 'home') renderHome();
    if (viewName === 'study') { renderStudySidebar(); renderStudyModule(); }
    if (viewName === 'games') { renderGamesSelector(); renderActiveGame(); }
    if (viewName === 'escape' && typeof window.renderEscapeRoom === 'function') window.renderEscapeRoom();
    if (viewName === 'tools') renderToolsView();
  }

  // ==========================================================================
  // Home View
  // ==========================================================================
  function renderHome() {
    updateHUD();
    const gamesGrid = document.getElementById('home-games-grid');
    gamesGrid.innerHTML = GAMES_META.map(g => `
      <div class="surface-card interactive" data-open-game="${g.id}" role="button" tabindex="0">
        <div>
          <div class="card-thumb-wrap">
            <img src="${g.img}" alt="${g.imgAlt}" loading="lazy" />
          </div>
          <div class="card-meta">
            <span class="badge ${g.isEscape ? 'badge-danger' : 'badge-teal'}">${g.badge}</span>
          </div>
          <h3>${g.title}</h3>
          <p>${g.desc}</p>
        </div>
        <div class="card-footer-line">
          <span>${g.isEscape ? 'כניסה לחדר הבריחה' : 'התחל משחק'}</span>
          <span>←</span>
        </div>
      </div>
    `).join('');

    const modsGrid = document.getElementById('home-modules-grid');
    modsGrid.innerHTML = MODULES_META.map(m => {
      const done = progress.completedModules.includes(m.id);
      return `
        <div class="surface-card interactive" data-open-module="${m.id}" role="button" tabindex="0">
          <div>
            <div class="card-meta">
              <span class="badge ${done ? 'badge-safe' : 'badge-neutral'}">${m.num} ${done ? '✓ נלמד' : ''}</span>
            </div>
            <h3>${m.title}</h3>
            <p>${m.desc}</p>
          </div>
          <div class="card-footer-line">
            <span>פתח יחידה</span>
            <span>←</span>
          </div>
        </div>
      `;
    }).join('');

    const badgesEl = document.getElementById('badges-container');
    badgesEl.innerHTML = BADGES_META.map(b => {
      const unlocked = progress.unlockedBadges.includes(b.id);
      return `
        <div class="achievement-card ${unlocked ? 'unlocked' : ''}">
          <div class="achievement-icon">${b.code}</div>
          <div>
            <strong style="display:block; font-size:0.92rem;">${b.title}</strong>
            <span style="font-size:0.8rem; color:var(--text-secondary);">${b.desc}</span>
          </div>
        </div>
      `;
    }).join('');

    gamesGrid.querySelectorAll('[data-open-game]').forEach(el => {
      const openGame = () => {
        if (el.dataset.openGame === 'escape') {
          switchView('escape');
          return;
        }
        currentGame = el.dataset.openGame;
        switchView('games');
      };
      el.addEventListener('click', openGame);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGame();
        }
      });
    });

    modsGrid.querySelectorAll('[data-open-module]').forEach(el => {
      const openMod = () => {
        currentModule = el.dataset.openModule;
        switchView('study');
      };
      el.addEventListener('click', openMod);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openMod();
        }
      });
    });
  }

  // ==========================================================================
  // Study Hub — 6 Complete Interactive Modules
  // ==========================================================================
  function renderStudySidebar() {
    const list = document.getElementById('study-sidebar-list');
    list.innerHTML = MODULES_META.map(m => {
      const done = progress.completedModules.includes(m.id);
      return `
        <button class="module-tab ${currentModule === m.id ? 'active' : ''}" data-mod="${m.id}">
          <span class="module-tab-title">${m.num}: ${m.title}</span>
          <span class="module-tab-sub">${done ? '✓ הושלם' : m.source}</span>
        </button>
      `;
    }).join('');

    list.querySelectorAll('.module-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        currentModule = btn.dataset.mod;
        renderStudySidebar();
        renderStudyModule();
      });
    });
  }

  function renderStudyModule() {
    const meta = MODULES_META.find(m => m.id === currentModule);
    const done = progress.completedModules.includes(currentModule);
    const article = document.getElementById('study-article');

    let bodyHtml = '';
    if (currentModule === 'schedule') bodyHtml = buildScheduleModule();
    else if (currentModule === 'general') bodyHtml = buildGeneralModule();
    else if (currentModule === 'timing') bodyHtml = buildTimingModule();
    else if (currentModule === 'catchup') bodyHtml = buildCatchupModule();
    else if (currentModule === 'special') bodyHtml = buildSpecialModule();
    else if (currentModule === 'anaphylaxis') bodyHtml = buildAnaphylaxisModule();

    article.innerHTML = `
      <div class="module-header">
        <div>
          <span class="badge badge-teal" style="margin-bottom:8px;">${meta.num}</span>
          <h2>${meta.title}</h2>
          <div class="module-source">מקור בתדריך: ${meta.source}</div>
        </div>
        <button id="toggle-module-done" class="btn ${done ? 'btn-secondary' : 'btn-primary'} btn-sm">
          ${done ? '✓ סומן כנלמד (בטל)' : 'סמן יחידה כנלמדה (+30 נק׳)'}
        </button>
      </div>
      ${bodyHtml}
    `;

    document.getElementById('toggle-module-done').addEventListener('click', () => toggleModuleDone(currentModule));
    wireStudyInteractions();
  }

  function buildScheduleModule() {
    const ages = DATA.scheduleAges;
    const rows = DATA.scheduleRows;

    const tableRowsHtml = rows.map(r => {
      const tds = ages.map(age => {
        const items = r.cells[age.id];
        if (!items) return '<td></td>';
        return `<td>${items.map(it => {
          let cls = 'vax-chip';
          if (it.cohort === '2025') cls += ' cohort-2025';
          if (it.cohort === '2024') cls += ' cohort-2024';
          if (scheduleCohortFilter === '2025' && it.cohort === '2024') cls += ' dimmed';
          if (scheduleCohortFilter === '2024' && it.cohort === '2025') cls += ' dimmed';
          return `<button type="button" class="${cls}" data-vax-info="${it.code}">${it.label || it.code}</button>`;
        }).join(' ')}</td>`;
      }).join('');
      return `<tr><th class="align-right">${r.disease}</th>${tds}</tr>`;
    }).join('');

    const vax = DATA.vaccineCatalog[selectedVaxCode] || DATA.vaccineCatalog.PCV20;

    return `
      <div class="topic-block">
        <h3>לוח חיסוני השגרה בגיל הילדות — עדכון ספטמבר 2026</h3>
        <p style="color:var(--text-secondary); margin-bottom:12px;">
          לחצו על כל תרכיב בטבלה לצפייה בפירוט הקליני, או החליפו תצוגת שנתון לידה כדי להבליט את השינוי בין ילידי 2025 ואילך לילידים עד 31.12.2024.
        </p>

        <div class="segmented-bar" role="group" aria-label="סינון לפי שנתון לידה">
          <button class="seg-btn ${scheduleCohortFilter === 'all' ? 'active' : ''}" data-cohort="all">הצג את כל הלוח</button>
          <button class="seg-btn ${scheduleCohortFilter === '2025' ? 'active' : ''}" data-cohort="2025">ילידי 1.1.2025 ואילך (צהוב²)</button>
          <button class="seg-btn ${scheduleCohortFilter === '2024' ? 'active' : ''}" data-cohort="2024">נולדו עד 31.12.2024 (ירוק³)</button>
        </div>

        <div class="table-wrap">
          <table class="clinical-table">
            <thead>
              <tr>
                <th class="align-right">החיסון</th>
                ${ages.map(a => `<th>${a.label}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${tableRowsHtml}</tbody>
          </table>
        </div>

        <div id="vax-detail-drawer" class="vax-detail-drawer">
          <div>
            <strong style="font-size:1.02rem; color:var(--brand-primary);">${vax.code} — ${vax.hebrew} (${vax.english})</strong>
            <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:4px;">
              <strong>סוג:</strong> ${vax.type} &nbsp;|&nbsp; <strong>דרך מתן:</strong> ${vax.route}
            </div>
            <p style="font-size:0.9rem; margin-top:6px;">${vax.notes}</p>
          </div>
        </div>

        <div class="callout callout-warn">
          <strong>הערות חובה למבחן מלוח ספטמבר 2026:</strong>
          <ul class="clean-list">
            <li><strong>¹ כלל 6 השבועות:</strong> החל מתאריך 3.4.22 ועד להודעה חדשה, החיסונים של גיל חודשיים ניתנים בגיל <strong>6 שבועות</strong>.</li>
            <li><strong>² ילידי 1.1.2025 ואילך (מסומן בצהוב):</strong> מנות 2 של <strong>MMR</strong> ו-<strong>Var</strong> הוקדמו לגיל <strong>18 חודשים</strong>; מנה 2 של <strong>HAV</strong> עברה לגיל <strong>6 שנים (כיתה א׳)</strong>.</li>
            <li><strong>³ ילידים עד 31.12.2024 (מסומן בירוק):</strong> מנה 2 של <strong>HAV</strong> בגיל <strong>24 חודשים</strong>; מנות 2 של <strong>MMR</strong> ו-<strong>Var</strong> בכיתה א׳ (גיל 6).</li>
            <li><strong>⁴ HPV:</strong> ניתן ב-2 מנות בכיתה ז׳–ח׳ (גיל 13–14). <strong>PCV20</strong> מחליף את PCV13 (2, 4, 12 חודשים).</li>
          </ul>
        </div>
      </div>

      <div class="topic-block">
        <h3>נספח 1: תרשים מתן חיסון RSV סביל לתינוקות ולקבוצות סיכון</h3>
        <figure class="clinical-figure">
          <img src="assets/images/rsv-seasons.jpg" alt="הגנה חיסונית סבילה לתינוק מול עונות הסתיו-חורף והאביב-קיץ" loading="lazy" />
          <figcaption>
            <strong>הגנה עונתית מפני RSV (נספח 1, ספטמבר 2026):</strong> עונת התחלואה הטיפוסית היא <strong>נובמבר–מרץ</strong>, וחודשי מתן החיסון בטיפת חלב הם <strong>ספטמבר עד 31 במרץ</strong>.
          </figcaption>
        </figure>
        <div class="card-grid-2">
          <div class="callout callout-info" style="margin:0;">
            <strong>ילידי ספטמבר עד מרץ (כולל)</strong>
            מתחסנים <strong>בבית החולים</strong> לאחר הלידה. תינוקות בעונתם הראשונה שלא חוסנו בבית החולים — יחוסנו בטיפת חלב (חודשי מתן החיסון: ספטמבר עד 31 במרץ).
          </div>
          <div class="callout callout-safe" style="margin:0;">
            <strong>ילידי אפריל עד אוגוסט (כולל)</strong>
            יתחסנו בתחילת העונה הבאה (ספטמבר–מרץ) <strong>בטיפות החלב</strong>. עונת התחלואה הטיפוסית ב-RSV היא נובמבר–מרץ.
          </div>
        </div>
        <div class="callout" style="margin-top:12px;">
          <strong>קבוצות סיכון (עונה שנייה):</strong> זכאים לחיסון RSV סביל גם בעונת התחלואה השנייה בחייהם (אוקטובר–מרץ), <strong>עד גיל שנתיים</strong>.
        </div>
        ${buildRsvCalculatorHtml('study')}
      </div>
    `;
  }

  function buildGeneralModule() {
    return `
      <div class="topic-block">
        <h3>1. סיווג סוגי החיסונים (כללי 1)</h3>
        <div class="table-wrap">
          <table class="clinical-table">
            <thead>
              <tr>
                <th class="align-right">משפחת תרכיב</th>
                <th class="align-right">נגד חיידקים</th>
                <th class="align-right">נגד נגיפים</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="align-right"><strong>חיים-מוחלשים</strong></td>
                <td class="align-right">שחפת (BCG), טייפואיד דרך הפה (Ty21a)</td>
                <td class="align-right">bOPV, חצבת, אדמת, חזרת (MMR), אבעבועות רוח, קדחת צהובה (YF), רוטה (Rota), שפעת בתרסיס אף</td>
              </tr>
              <tr>
                <td class="align-right"><strong>מומתים / חלקים נבחרים</strong></td>
                <td class="align-right">כולירה, טייפואיד בזריקה, אנתרקס, דבר; <em>תת-יחידה:</em> שעלת אסלולרית (aP ב-DTaP)</td>
                <td class="align-right">IPV, דלקת כבד A (HAV), כלבת, שפעת בזריקה, אבעבועות הקוף (Mpox), דלקת מוח יפנית (JE)</td>
              </tr>
              <tr>
                <td class="align-right"><strong>מצומדים (Conjugated)</strong></td>
                <td class="align-right">Hib, מנינגוקוק, פנוימוקוק (PCV20) — צימוד לחלבון נשא להגברת התגובה</td>
                <td class="align-right">—</td>
              </tr>
              <tr>
                <td class="align-right"><strong>טוקסואידים</strong></td>
                <td class="align-right">אסכרה (דיפתריה), פלצת (טטנוס) — נגד הרעלן שהחיידק מפריש</td>
                <td class="align-right">—</td>
              </tr>
              <tr>
                <td class="align-right"><strong>הנדסה גנטית / mRNA</strong></td>
                <td class="align-right">—</td>
                <td class="align-right"><em>הנדסה גנטית:</em> HBV, HPV, שלבקת חוגרת, RSV למבוגרים.<br/><em>mRNA:</em> נגיף הקורונה החדש</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="topic-block">
        <h3>2. שרשרת הקור, הכנה ואופן ההזרקה (כללי 2–4)</h3>
        <div class="card-grid-2">
          <figure class="clinical-figure contain" style="margin:0;">
            <img src="assets/images/injection-sites.jpg" alt="איור אתרי הזרקה בילדים: Vastus Lateralis בתינוק, Deltoid ו-Triceps בילד" loading="lazy" />
            <figcaption>
              <strong>מפת אתרי ההזרקה המומלצים (סעיף 7.2):</strong>
              <div class="legend-pills">
                <span class="badge badge-teal"><span class="legend-dot" style="background:#0d6473;"></span>IM &lt;3 שנים: Vastus Lateralis (ירך)</span>
                <span class="badge badge-teal"><span class="legend-dot" style="background:#1c8a99;"></span>IM ≥3 שנים: Deltoid (זרוע)</span>
                <span class="badge badge-danger"><span class="legend-dot" style="background:#c95632;"></span>SC: Triceps עליון-חיצוני</span>
              </div>
            </figcaption>
          </figure>
          <figure class="clinical-figure contain" style="margin:0;">
            <img src="assets/images/cold-chain-fridge.jpg" alt="מקרר חיסונים ייעודי בשרשרת הקור: מדפים אמצעיים מלאים, דלת ריקה ומרווח מהדופן האחורית" loading="lazy" />
            <figcaption>
              <strong>אחסון תקין בשרשרת הקור (סעיף 5.1):</strong>
              <div class="legend-pills">
                <span class="badge badge-safe">✓ מדפים אמצעיים (2°C–8°C)</span>
                <span class="badge badge-danger">✗ דלת המקרר ריקה</span>
                <span class="badge badge-danger">✗ מרווח מהדופן האחורית</span>
              </div>
            </figcaption>
          </figure>
        </div>

        <div class="card-grid-2" style="margin-top:14px;">
          <div class="callout callout-info" style="margin:0;">
            <strong>אחסון ושרשרת קור (סעיף 5)</strong>
            <ul class="clean-list">
              <li>קירור בין <strong>2°C ל-8°C</strong> במקרר ייעודי לחיסונים ותרופות בלבד.</li>
              <li><strong>אסור</strong> לאחסן בדלת המקרר (טמפרטורה לא יציבה).</li>
              <li><strong>אסור</strong> להצמיד לדופן האחורית (חשש להקפאת החיסון).</li>
              <li>יש למנוע חשיפה לאור ולהקפיד על שרשרת קור בהעברה.</li>
            </ul>
          </div>
          <div class="callout callout-safe" style="margin:0;">
            <strong>הכנה, חיטוי והשגחה (סעיפים 6–7.1)</strong>
            <ul class="clean-list">
              <li>וידוא תוקף ומראה צלול ללא גופים זרים. לאחר ניעור — אם נותרו גושים/חלקיקים, <strong>אין להשתמש</strong> (דיווח לאחות אפידמיולוגית, רוקח מחוזי ויצרן).</li>
              <li>חיטוי העור ב-<strong>chlorhexidine 0.5% + alcohol 70%</strong> וייבוש טרם ההזרקה.</li>
              <li>השגחה בישיבה/שכיבה במוסד למשך <strong>15 דקות</strong> (או 30 דקות ברגישות מיידית לא-אנפילקטית).</li>
            </ul>
          </div>
        </div>

        <div class="callout" style="margin-top:14px;">
          <strong>מקום ודרך ההזרקה (סעיף 7.2):</strong>
          <ul class="clean-list">
            <li><strong>IM (תוך-שרירי):</strong> עד גיל 3 שנים — שריר הירך הקדמי-צדדי (<strong>Vastus Lateralis</strong>); מגיל 3 ומעלה ומבוגרים — שריר הזרוע (<strong>Deltoid</strong>). חיסונים המכילים מלחי אלומיניום (HAV, HBV, Td, DT, Hib, DTaP, PCV) חייבים הזרקה עמוקה ל-IM למניעת תגובה מקומית!</li>
            <li><strong>SC (תת-עורי):</strong> החלק העליון-החיצוני של שריר ה-<strong>Triceps</strong> בזרוע.</li>
            <li><strong>ID (תוך-עורי):</strong> החלק הפנימי של האמה או בגב מתחת לסקפולה.</li>
            <li><strong>הזרקות מרובות:</strong> אין לערבב תרכיבים באותו מזרק (ללא הוראת יצרן). יש לתעד מיקום כל חיסון. אם מזריקים 2 זריקות באותה גפה — שמירה על מרחק <strong>2.5 ס״מ לפחות</strong> (הירך מועדפת בילדים).</li>
          </ul>
        </div>
      </div>

      <div class="topic-block">
        <h3>3. חליפיות בין יצרנים וטעויות במתן (סעיפים 7.4–7.5 + עדכון ינואר 2025!)</h3>
        <div class="callout callout-danger">
          <strong>עדכון רשמי ינואר 2025 (סימוכין 18498125 — ד״ר אור קריגר):</strong>
          במתן חיסון בדרך לא מומלצת (IM במקום SC או SC במקום IM), ככלל המנה נחשבת — <strong>למעט 5 יוצאים מן הכלל שבהם מתן SC במקום IM אינו נחשב וחובה לחזור על המנה:</strong>
          <ol class="clean-list" style="margin-top:8px;">
            <li><strong>הפטיטיס B (HBV)</strong></li>
            <li><strong>HPV (פפילומה)</strong></li>
            <li><strong>כלבת (Rabies)</strong></li>
            <li><strong>שפעת מומת</strong></li>
            <li><strong>מנינגוקוקוס B (Bexsero)</strong> — נוסף בעדכון 19.1.2025!</li>
          </ol>
          <p style="margin-top:8px; font-size:0.88rem;">* בנוסף: בחיסון <strong>אבעבועות הקוף (Mpox)</strong> שניתן בטעות 0.1 מ״ל SC/IM במקום ID — מחסנים באותו מפגש ב-0.1 מ״ל ID במרחק 5 ס״מ לפחות.</p>
        </div>

        <ul class="clean-list">
          <li><strong>מינון נמוך מהמומלץ (דליפה) או תרכיב פג תוקף:</strong> אין להחשיב את המנה. בחיסון <em>מומת</em> — חוזרים בהקדם (באותו ביקור או בכל רווח). בחיסון <em>חי-מוחלש</em> — באותו יום; ואם לא, שומרים על רווח 4 שבועות או 90 יום בהתאם לחיסון.</li>
          <li><strong>יוצא מן הכלל — נגיף רוטה (Rota):</strong> אין צורך לחזור על המנה במקרה של דליפה, פליטה או הקאה!</li>
          <li><strong>חליפיות יצרנים (7.4):</strong> ניתן להשלים סדרה מיצרן אחר ברוב החיסונים (עדיף על דחייה), <strong>למעט מנינגוקוק B</strong> (חובה אותו יצרן לכל הסדרה). אם מעבר יצרן משנה את מספר המנות (כגון רוטה) — נותנים את מספר המנות הגבוה יותר.</li>
          <li><strong>רישום ותיעוד (סעיף 10):</strong> 7 פרטי חובה ברשומה ובפנקס (נשמר לכל החיים): תאריך, מספר מנה בסדרה, סוג החיסון, שם החיסון, מספר אצווה, שם המוסד ושם המבצע. גם החלטה שלא לחסן מתועדת!</li>
          <li><strong>דיווח AEFI (סעיף 11):</strong> אירוע חמור (טיפול דחוף בקהילה, פינוי למיון או פטירה) — דיווח מיידי בכתב וטלפונית לאחראי מערך אירועים מיוחדים, ללשכת הבריאות האזורית ולאגף לאפידמיולוגיה (<code>AEFI.Israel@moh.gov.il</code>).</li>
        </ul>
      </div>
    `;
  }

  function buildTimingModule() {
    return `
      <div class="topic-block">
        <h3>1. כללי זהב בעיתוי ומרווחי זמן (עיתוי 1–3)</h3>
        <div class="card-grid-2">
          <div class="callout callout-safe" style="margin:0;">
            <strong>הפסקה בסדרה? לא מתחילים מחדש!</strong>
            רווחי זמן ארוכים מהמומלץ אינם פוגעים ברמת החסינות הסופית. מחשיבים את כל המנות הקודמות וממשיכים מהנקודה בה הסדרה נפסקה.
          </div>
          <div class="callout callout-info" style="margin:0;">
            <strong>תקופת החסד (Grace Period — 4 ימים)</strong>
            מנה שניתנה <strong>4 ימים או פחות</strong> לפני גיל המינימום או לפני המרווח המינימלי נחשבת כתקפה! (5 ימים ומעלה מוקדם מדי — אינה נחשבת, ויש לחזור עליה לאחר מרווח מינימלי של ≥4 שבועות).
          </div>
        </div>

        <div class="callout callout-warn" style="margin-top:14px;">
          <strong>מתן תרכיבים שונים בו-זמנית או בזמנים שונים:</strong>
          <ul class="clean-list">
            <li><strong>חי-מוחלש + חי-מוחלש:</strong> או <strong>בו-זמנית (באותו יום)</strong>, או בהפרש של <strong>4 שבועות לפחות</strong> (למניעת interference). <em>יוצאים מן הכלל:</em> <strong>OPV ו-Rota</strong> ניתנים בכל מרווח זמן מול MMR/Var/BCG!</li>
            <li><strong>מומת + חי-מוחלש</strong> או <strong>מומת + מומת:</strong> אין צורך ברווח זמן כלל! <em>יוצא מן הכלל:</em> בין <strong>קדחת צהובה (YF)</strong> ל<strong>כולירה</strong> מומלץ רווח של <strong>3 שבועות לפחות</strong>.</li>
          </ul>
        </div>

        <h3 style="margin-top:22px;">2. טבלת גיל מינימום ומרווחים מינימליים</h3>
        <div class="table-wrap">
          <table class="clinical-table">
            <thead>
              <tr>
                <th class="align-right">תרכיב</th>
                <th>גיל מינימום למנה 1</th>
                <th>מרווח מינימלי בבסיס</th>
                <th class="align-right">מרווח דחף / הערות מפתח</th>
              </tr>
            </thead>
            <tbody>
              ${DATA.minIntervals.map(row => `
                <tr>
                  <td class="align-right"><strong>${row.vax}</strong></td>
                  <td>${row.minAge}</td>
                  <td>${row.baseGap}</td>
                  <td class="align-right">${row.boosterGap}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="topic-block">
        <h3>3. אימונוגלובולינים / מוצרי דם מול חיסונים (עיתוי 4–5)</h3>
        <ul class="clean-list" style="margin-bottom:14px;">
          <li><strong>תרכיבים מומתים:</strong> אין צורך בשום רווח זמן! ניתן לתת לפני, אחרי או בו-זמנית (במקומות נפרדים — למשל HBIG+HBV, TIG+טטנוס, RIG+כלבת, IG+HAV).</li>
          <li><strong>חיסונים חיים-מוחלשים שלא מושפעים מ-IG:</strong> OPV, BCG, YF, Ty21a, Rota — <strong>0 רווח זמן</strong>! וכן <strong>Palivizumab (RSV)</strong> מול MMR/Var — <strong>0 רווח זמן</strong>!</li>
          <li><strong>לאחר מתן MMR/Var — דחיית IG/דם:</strong> יש לדחות IG/מוצרי דם ב-<strong>שבועיים לפחות</strong>; אם ניתן בכל זאת תוך שבועיים — חוזרים על החיסון לאחר 3–11 חודשים (לפי הטבלה).</li>
          <li><strong>Anti-Rh₀(D) סמוך ללידה:</strong> אין למנוע MMR/אדמת לאם לאחר לידה; בודקים נוגדנים כעבור 8 שבועות (אם אין חסינות — חוזרים אחרי 3 חודשים).</li>
        </ul>
        ${buildIgLookupHtml('study')}
      </div>
    `;
  }

  function buildCatchupModule() {
    const grp = DATA.catchupGroups[catchupTab];
    return `
      <div class="topic-block">
        <h3>1. קביעת מצב חיסוני ועקרונות השלמה (השלמה 1–2)</h3>
        <div class="callout callout-info">
          <strong>כלל הזהב לתיעוד חסר:</strong>
          קביעת מצב חיסון מבוססת על תיעוד רפואי (פנקס, מחשבה בריאה, רחלי) או מידע ברור ומהימן מההורים הכולל שם המחלה ומספר המנות. <strong>בכל מקרה של היעדר מידע או ספק — מתייחסים לילד כאל מי שלא חוסן!</strong> אם חסרה אחת הרשומות ניתן לחסן על סמך רשומה אחת ולהשלים תיעוד בהקדם.
        </div>

        <ul class="clean-list">
          <li><strong>אוכלוסיית יעד:</strong> גילאי 0–17 שנים (ועד גיל 21 במוסדות לחינוך מיוחד) שלא חוסנו כלל או חוסנו חלקית.</li>
          <li><strong>מתן בו-זמנית:</strong> משלימים מנות חסרות בו-זמנית במקומות הזרקה נפרדים. אם יש איחור של חודש ומעלה — עדיף להשלים לפי המרווח המינימלי המומלץ.</li>
          <li><strong>חסימת גיל ל-Hib ו-PCV:</strong> Hib מושלם בשנתיים הראשונות לחיים. PCV לילדים בריאים עד גיל 5 (59 חודשים); לקבוצות סיכון עד גיל 6 (71 חודשים).</li>
          <li><strong>Rota:</strong> מנה ראשונה עד גיל <strong>14 שבועות ו-6 ימים</strong>; מנה שלישית לא יאוחר מגיל <strong>8 חודשים ו-0 ימים</strong>.</li>
          <li><strong>HPV:</strong> מתחילים בכיתה ח׳ — <strong>2 מנות</strong> (מרווח 5 חודשים); מתחילים מכיתה ט׳ ואילך — <strong>3 מנות</strong>.</li>
          <li><strong>Tdap בכיתה ח׳:</strong> אם הילד קיבל Tdap מאוחר בכיתה ו׳ או ז׳ (גיל 11–13) — אין צורך במנה נוספת בכיתה ח׳. אם לא קיבל בכיתה ב׳ — משלימים במנה אחת בלבד של Tdap (ואם חסר גם IPV — בתרכיב Tdap-IPV).</li>
        </ul>
      </div>

      <div class="topic-block">
        <h3>2. לוח השלמת חיסונים מותאם לפי קבוצת גיל (השלמה 3)</h3>
        <div class="segmented-bar" role="group" aria-label="בחירת קבוצת גיל להשלמה">
          ${Object.keys(DATA.catchupGroups).map(k => `
            <button class="seg-btn ${catchupTab === k ? 'active' : ''}" data-catchup="${k}">${DATA.catchupGroups[k].title}</button>
          `).join('')}
        </div>

        <div class="callout" style="margin-top:8px;">
          <strong>${grp.title}</strong>
          ${grp.summary}
        </div>

        <div class="table-wrap">
          <table class="clinical-table">
            <thead>
              <tr>
                <th style="width:160px;">מועד הפעולה</th>
                <th class="align-right">חיסונים להשלמה</th>
                <th class="align-right">הערות קליניות</th>
              </tr>
            </thead>
            <tbody>
              ${grp.visits.map(v => `
                <tr>
                  <td><strong>${v.time}</strong></td>
                  <td class="align-right"><strong>${v.vaccines}</strong></td>
                  <td class="align-right">${v.note}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function buildSpecialModule() {
    return `
      <div class="topic-block">
        <h3>1. הריון, הנקה, פגים ואשפוז ממושך (מצב 1–2)</h3>
        <div class="card-grid-2">
          <div class="callout callout-info" style="margin:0;">
            <strong>הריון והנקה</strong>
            <ul class="clean-list">
              <li><strong>הריון:</strong> להימנע מחיסונים חיים-מוחלשים (סיכון תיאורטי; אם ניתן בטעות — <strong>אין הצדקה להפסקת הריון!</strong>). מומתים וחיסון סביל מותרים.</li>
              <li><strong>אישה הרה בסביבה הקרובה:</strong> <strong>אינה</strong> הוריית נגד לחיסון חי-מוחלש לילד!</li>
              <li><strong>הנקה:</strong> כל החיסונים מותרים לתינוק ולאם המניקה, פרט ל<strong>קדחת צהובה (YF)</strong> שמהווה אזהרה.</li>
            </ul>
          </div>
          <div class="callout callout-safe" style="margin:0;">
            <strong>פגים ומשקל לידה נמוך (&lt;2,500 ג׳)</strong>
            <ul class="clean-list">
              <li>מחסנים לפי <strong>הגיל הכרונולוגי</strong> ובמינון הרגיל ברגע שהמצב יציב (גם באשפוז).</li>
              <li><strong>HBV במשקל &lt;2,000 ג׳:</strong> לפי מצב HBsAg של האם.</li>
              <li><strong>סיכון לאפניאה/ברדיקרדיה:</strong> בפגים (&lt;1,000 ג׳, או משקל &lt;2,000 ג׳ עם אפניאה ב-24 ש׳ שקדמו) — לשקול <strong>השגחה של 48 שעות</strong> לאחר חיסון ראשון בביה״ח.</li>
              <li><strong>אשפוז &gt;חודש:</strong> המחלקה מתאמת חיסון עם לשכת הבריאות ורושמת בפנקס ובמכתב שחרור.</li>
            </ul>
          </div>
        </div>

        <div class="callout" style="margin-top:14px;">
          <strong>מצבים שאינם מהווים הוריית נגד ("מלכודות מבחן"):</strong>
          חשיפה למחלה מדבקת (אף עשויה למנוע מחלה בחצבת/אבעבועות/HAV) • החלמה ממחלה חדה • טיפול באנטיביוטיקה כשלעצמו • מחלה קלה עם חום מתחת ל-38°C • סיפור משפחתי של פרכוסים/אפילפסיה • אלרגיה לא-ספציפית (אסתמה, אקזמה, קדחת השחת) • <strong>אלרגיה לביצה מול MMR/MMRV</strong> • רגישות לא-אנפילקטית לאנטיביוטיקה (כגון contact dermatitis לנאומיצין; בחיסוני השגרה אין פניצילין!).
        </div>
      </div>

      <div class="topic-block">
        <h3>2. הפרעות נוירולוגיות ומחלות ממושכות (מצב 3–4)</h3>
        <ul class="clean-list">
          <li><strong>נוירולוגיה:</strong> הפרעה פעילה/לא קבועה או אפילפסיה לא מאוזנת = <strong>אזהרה (precaution)</strong> למרכיב השעלת. הפרעה קבועה יציבה (CP, Spina Bifida) או אפילפסיה יציבה ללא התקפים <strong>שנה לפחות</strong> — מותר לחסן ולהמשיך טיפול נוגד פרכוסים ללא שינוי!</li>
          <li><strong>הפרעות קרישה (המופיליה/טרומבוציטופניה):</strong> מחט <strong>23G או דקה יותר</strong>, לחיצה <strong>1–2 דקות לפחות</strong> (או מיד אחרי גורם קרישה). רק בהמופיליה קשה שוקלים SC בהתייעצות המטולוג.</li>
          <li><strong>אספלניה (היעדר/כריתת טחול, אנמיה חרמשית):</strong> שגרה + <strong>פנוימוקוק, Hib</strong> (שקילת מנה נוספת ≥14 יום לפני כריתת טחול) ו<strong>מנינגוקוק</strong>.</li>
          <li><strong>מחלת כבד ממושכת:</strong> דגש על <strong>HAV ו-HBV</strong>. <strong>שתל שבלולי (Cochlear):</strong> שגרה + פנוימוקוק לקבוצות סיכון.</li>
        </ul>
      </div>

      <div class="topic-block">
        <h3>3. טיפול בסטרואידים — מחשבון החלטה לחיסונים חיים-מוחלשים (מצב 5)</h3>
        ${buildSteroidHelperHtml('study')}
      </div>

      <div class="topic-block">
        <h3>4. דיכוי חיסוני, השתלות ו-HIV (מצב 6–11)</h3>
        <ul class="clean-list">
          <li><strong>ליקוי חיסוני חמור:</strong> מומתים מותרים (מומלץ <strong>מינון כפול של HBV</strong>!). נמנעים מחיים-מוחלשים (בממאירות בהפוגה — שקילה החל מ-<strong>3 חודשים</strong> מהפסקת טיפול). בני-בית: מותר MMR ו-Var (נמנעים ממגע אם מופיעה פריחת Var), לפוליו <strong>IPV בלבד</strong>!</li>
          <li><strong>השתלת מח עצם (BMT):</strong> מתייחסים למטופל כ<strong>לא-מחוסן כלל</strong> ומחסנים מחדש לפי הלוח (שפעת מומת מחודש 3; PCV מחודש 3; DTaP/Tdap/Hib/IPV מחודש 6; HBV מחודש 7; HAV מחודש 12; MMR/Var רק מ-<strong>24 חודשים</strong> ללא דיכוי וללא GVHD ממושכת).</li>
          <li><strong>השתלת איברים מוצקים:</strong> חיסונים חיים לפחות <strong>חודש לפני ההשתלה</strong>; חיסונים מומתים <strong>6 חודשים לפחות אחרי ההשתלה</strong>; אין לתת חיים תחת דיכוי חיסוני.</li>
          <li><strong>HIV (מצב 10–11):</strong> דיכוי חמור = <strong>CD4 &lt;15%</strong> בכל גיל או <strong>&lt;200 תאים/μL</strong> בגיל 5+. ללא דיכוי חמור: מותר MMR ו-Var לאחר התייעצות מרכז AIDS (אסור MMRV ואסור OPV!). עם דיכוי חמור: מומתים בלבד (לרבות שפעת מומת ופנוימוקוק), אסור MMR/Var/BCG/OPV. בחשיפה לחצבת/אבעבועות/פלצת — שוקלים חיסון סביל (IG/VZIG/TIG) גם אם חוסנו בעבר.</li>
        </ul>
      </div>
    `;
  }

  function buildAnaphylaxisModule() {
    return `
      <div class="topic-block">
        <h3>1. אבחנה מבדלת בין אנפילקסיס לתופעות מיידיות אחרות (אנפילקסיס 1–2)</h3>
        <p style="color:var(--text-secondary); margin-bottom:10px;">
          אנפילקסיס נדיר ביותר (~1 למיליון מנות), מופיע לרוב ללא גורם סיכון ידוע, ומתבטא בהופעה פתאומית ודוהרת של עור/ריריות + נשימה ו/או הלם (לעיתים נדירות אף ללא פריחה!).
        </p>
        <div class="table-wrap">
          <table class="clinical-table">
            <thead>
              <tr>
                <th>מדד</th>
                <th style="background:var(--status-danger-soft); color:var(--status-danger);">אנפילקסיס</th>
                <th>עילפון (Syncope)</th>
                <th>תגובת חרדה</th>
                <th>אלרגית אחרת</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>עיתוי</strong></td>
                <td>לרוב דקות עד שעות</td>
                <td>שניות עד דקות</td>
                <td>שניות עד דקות</td>
                <td>דקות עד שעה</td>
              </tr>
              <tr>
                <td><strong>עור</strong></td>
                <td>אורטיקריה, אנגיואדמה, סומק כללי, גרד</td>
                <td>חיוורון, עור קר ולח</td>
                <td>לעיתים הזעה או חיוורון</td>
                <td>אורטיקריה/אנגיואדמה מבודדת או מקומית</td>
              </tr>
              <tr>
                <td><strong>נשימה</strong></td>
                <td>שטחית ומאומצת, שיעול, צפצופים, סטרידור, מחנק, כחלון</td>
                <td>שטחית אך לא מאומצת</td>
                <td>נשמת (היפרוונטילציה)</td>
                <td>תקינה</td>
              </tr>
              <tr>
                <td><strong>לב וכלי דם</strong></td>
                <td><strong>דופק מהיר וחלש</strong>, דופק מרכזי חלש/לא נמוש, ל״ד נמוך</td>
                <td><strong>דופק איטי והולם</strong>, דופק מרכזי חזק, לעיתים ל״ד נמוך</td>
                <td>דופק סדיר ומהיר, ל״ד שמור</td>
                <td>תקינה</td>
              </tr>
              <tr>
                <td><strong>אחר / טיפול</strong></td>
                <td>בלבול, הקאות, אובדן סוגרים → <strong>אדרנלין IM מיד!</strong></td>
                <td>סחרחורת, "שחור בעיניים" → השכבה והרמת רגליים</td>
                <td>חרדה → הרגעת המטופל</td>
                <td>ללא סימנים סיסטמיים → רופא + הכנת אדרנלין + השגחה</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="topic-block">
        <h3>2. מחשבון מינון אדרנלין (1:1000 = 1 מ״ג/מ״ל) בהזרקה IM</h3>
        ${buildAdrenalineCalcHtml('study')}
      </div>

      <div class="topic-block">
        <h3>3. נספח 1 — אלגוריתם הטיפול באנפילקסיס וציוד חובה במרפאה</h3>
        <div class="algo-flow">
          <div class="algo-step"><div class="algo-num">1</div><div><strong>זיהוי וחשד לאנפילקסיס:</strong> הופעה פתאומית של תופעות עוריות + בעיה בנתיב אוויר/נשימה ו/או סימני הלם.</div></div>
          <div class="algo-step"><div class="algo-num">2</div><div><strong>קריאה לעזרה:</strong> הזעקת רופא/פרמדיק ומד״א לפינוי בשכיבה לביה״ח.</div></div>
          <div class="algo-step"><div class="algo-num">3</div><div><strong>תנוחה וחשיפה:</strong> השכבה על הגב, חשיפת צוואר וחזה, והרמת רגליים (אלא אם יש מצוקה נשימתית).</div></div>
          <div class="algo-step"><div class="algo-num">4</div><div><strong>הזרקת אדרנלין IM בקדמת הירך:</strong> תמיסה 1:1000 במינון 0.01 מ״ל/ק״ג (מקס׳ 0.5 מ״ל). <strong>אסור SC! לא מומלץ IV!</strong> (לגפה שלא חוסנה, או לירך אם חוסן בשתיהן).</div></div>
          <div class="algo-step"><div class="algo-num">5</div><div><strong>ABC ותמיכה:</strong> פתיחת נתיב אוויר, הנשמה, חמצן במסכה, מוניטור, עיסוי לב אם אין דופק, בולוס איזוטוני (20 מ״ל/ק״ג ילד; 1 ליטר מבוגר) ובטא-2 באינהלציה לפי סמכות.</div></div>
          <div class="algo-step"><div class="algo-num">6</div><div><strong>הערכה חוזרת ומנה נוספת:</strong> בהיעדר שיפור — מנה זהה נוספת של אדרנלין לאחר <strong>5–15 דקות</strong> בהוראת רופא או מוקד מד״א.</div></div>
          <div class="algo-step"><div class="algo-num">7</div><div><strong>פינוי ודיווח חובה:</strong> פינוי כל מקרה לביה״ח <strong>בשכיבה</strong> (בגלל סכנת תגובה בי-פאזית, גם אם יש שיפור!) בצירוף <strong>נספח 2</strong> + דיווח ללשכת הבריאות (AEFI).</div></div>
        </div>

        <figure class="clinical-figure contain">
          <img src="assets/images/anaphylaxis-kit.svg" alt="ערכת חירום לטיפול באנפילקסיס: 2 אמפולות אדרנלין צלולות, 2 מזרקים ומחטים, מסיכת חמצן ומוניטור" loading="lazy" />
          <figcaption>
            <strong>ערכת חירום מוכנה לטיפול מיידי באנפילקסיס (סעיף 4.1):</strong> 2 אמפולות אדרנלין 1:1000 צלולות ובתוקף + 2 מזרקים 1–2 מ״ל ומחטים מותאמות לגיל + מסיכת חמצן ומוניטור (אם זמינים).
          </figcaption>
        </figure>

        <div class="callout callout-danger">
          <strong>ערכת אנפילקסיס חובה בכל מוסד מחסן (סעיף 4.1):</strong>
          2 אמפולות אדרנלין בריכוז 1 מ״ג/מ״ל בתוקף (לוודא שהתמיסה <strong>צלולה ולא כהה</strong>) + 2 מזרקים בנפח 1.0 או 2.0 מ״ל ומחטים מתאימות לגיל המחוסנים.
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // Reusable Interactive Clinical Tools (Used in Study Hub & Tools Tab)
  // ==========================================================================
  function buildRsvCalculatorHtml(prefix) {
    return `
      <div class="tool-panel" data-tool="rsv">
        <h4>מחשבון תזמון חיסון RSV סביל (נספח 1, ספטמבר 2026)</h4>
        <div class="form-grid">
          <div class="field-group">
            <label for="${prefix}-rsv-month">חודש הלידה של התינוק</label>
            <select id="${prefix}-rsv-month" class="rsv-month-sel">
              <option value="9">ספטמבר (9)</option>
              <option value="10">אוקטובר (10)</option>
              <option value="11">נובמבר (11)</option>
              <option value="12">דצמבר (12)</option>
              <option value="1">ינואר (1)</option>
              <option value="2">פברואר (2)</option>
              <option value="3">מרץ (3)</option>
              <option value="4">אפריל (4)</option>
              <option value="5">מאי (5)</option>
              <option value="6" selected>יוני (6)</option>
              <option value="7">יולי (7)</option>
              <option value="8">אוגוסט (8)</option>
            </select>
          </div>
          <div class="field-group">
            <label for="${prefix}-rsv-risk">שייכות לקבוצת סיכון (עונה שנייה)</label>
            <select id="${prefix}-rsv-risk" class="rsv-risk-sel">
              <option value="no">ללא גורמי סיכון מיוחדים</option>
              <option value="yes">תינוק בקבוצת סיכון (עד גיל שנתיים)</option>
            </select>
          </div>
        </div>
        <div class="tool-result rsv-result"></div>
      </div>
    `;
  }

  function buildAdrenalineCalcHtml(prefix) {
    return `
      <div class="tool-panel" data-tool="adrenaline">
        <h4>מחשבון אדרנלין 1:1000 (1 מ״ג/מ״ל) — הזרקה IM לירך</h4>
        <div class="form-grid">
          <div class="field-group">
            <label for="${prefix}-adr-mode">שיטת חישוב</label>
            <select id="${prefix}-adr-mode" class="adr-mode-sel">
              <option value="weight">לפי משקל המטופל (עדיף!)</option>
              <option value="age">לפי גיל (כאשר המשקל אינו ידוע)</option>
            </select>
          </div>
          <div class="field-group adr-weight-wrap">
            <label for="${prefix}-adr-weight">משקל בק״ג (ק״ג)</label>
            <input id="${prefix}-adr-weight" class="adr-weight-inp" type="number" min="2" max="120" step="0.5" value="22" />
          </div>
          <div class="field-group adr-age-wrap" style="display:none;">
            <label for="${prefix}-adr-age">קבוצת גיל</label>
            <select id="${prefix}-adr-age" class="adr-age-sel">
              <option value="0.1">פחות משנה (&lt;1)</option>
              <option value="0.2">גיל 1–4 שנים</option>
              <option value="0.3" selected>גיל 5–9 שנים</option>
              <option value="0.4">גיל 10–12 שנים</option>
              <option value="0.5">גיל 13 ומעלה</option>
            </select>
          </div>
        </div>
        <div class="tool-result adr-result"></div>
      </div>
    `;
  }

  function buildSteroidHelperHtml(prefix) {
    return `
      <div class="tool-panel" data-tool="steroid">
        <h4>מחשבון החלטה: מתן חיסון חי-מוחלש תחת טיפול בסטרואידים (מצב 5)</h4>
        <div class="form-grid">
          <div class="field-group">
            <label for="${prefix}-st-route">סוג/מסלול הטיפול</label>
            <select id="${prefix}-st-route" class="st-route-sel">
              <option value="local">מקומי (שאיפה, עור, עיניים, פרקים) או תחליפי (אדיסון)</option>
              <option value="low">סיסטמי במינון נמוך-בינוני (&lt;2 מ״ג/ק״ג או &lt;20 מ״ג/יום)</option>
              <option value="high_short">סיסטמי במינון גבוה (≥2 מ״ג/ק״ג או ≥20 מ״ג/יום) — פחות משבועיים</option>
              <option value="high_long" selected>סיסטמי במינון גבוה (≥2 מ״ג/ק״ג או ≥20 מ״ג/יום) — שבועיים ויותר</option>
            </select>
          </div>
          <div class="field-group">
            <label for="${prefix}-st-bg">האם מחלת הרקע עצמה מדכאת חיסון?</label>
            <select id="${prefix}-st-bg" class="st-bg-sel">
              <option value="no">לא (לדוגמה: אסתמה)</option>
              <option value="yes">כן (דיכוי חיסוני עקב מחלת רקע)</option>
            </select>
          </div>
        </div>
        <div class="tool-result st-result"></div>
      </div>
    `;
  }

  function buildIgLookupHtml(prefix) {
    return `
      <div class="tool-panel" data-tool="ig">
        <h4>איתור מהיר: רווח זמן מאימונוגלובולינים ומוצרי דם ל-MMR / Var (עיתוי 5)</h4>
        <input type="search" id="${prefix}-ig-search" class="search-input ig-search-inp" placeholder="חפש תכשיר (קוואסקי, Packed, HBIG, טסיות)..." />
        <div class="table-wrap" style="margin-top:6px;">
          <table class="clinical-table" style="min-width:520px;">
            <thead>
              <tr>
                <th class="align-right">תכשיר / מוצר דם</th>
                <th>מתן</th>
                <th>מינון</th>
                <th>המתנה (חודשים)</th>
              </tr>
            </thead>
            <tbody class="ig-tbody"></tbody>
          </table>
        </div>
      </div>
    `;
  }

  function wireAllTools(container) {
    // RSV Calculators
    container.querySelectorAll('[data-tool="rsv"]').forEach(panel => {
      const mSel = panel.querySelector('.rsv-month-sel');
      const rSel = panel.querySelector('.rsv-risk-sel');
      const out = panel.querySelector('.rsv-result');
      const update = () => {
        const m = Number(mSel.value);
        const isRisk = rSel.value === 'yes';
        const isInSeason = (m >= 9 || m <= 3);
        let msg = '';
        if (isInSeason) {
          msg = `<strong style="color:var(--brand-primary);">עונה ראשונה: מתחסן בבית החולים לאחר הלידה!</strong><br/>תינוקות ילידי ספטמבר–מרץ מתחסנים בבית החולים (ואם לא חוסנו שם — יושלם בטיפת חלב עד 31 במרץ).`;
        } else {
          msg = `<strong style="color:var(--status-safe);">עונה ראשונה: מתחסן בתחילת העונה הבאה בטיפת חלב (ספטמבר–31 במרץ).</strong><br/>ילידי אפריל–אוגוסט אינם מתחסנים בקיץ אלא עם פתיחת עונת החיסון בטיפת חלב.`;
        }
        if (isRisk) {
          msg += `<br/><span style="color:var(--accent-warm); font-weight:600;">+ קבוצת סיכון: זכאי למנה נוספת בעונת התחלואה השנייה לחייו (עד גיל שנתיים).</span>`;
        }
        out.innerHTML = msg;
      };
      mSel.addEventListener('change', update);
      rSel.addEventListener('change', update);
      update();
    });

    // Adrenaline Calculators
    container.querySelectorAll('[data-tool="adrenaline"]').forEach(panel => {
      const modeSel = panel.querySelector('.adr-mode-sel');
      const wWrap = panel.querySelector('.adr-weight-wrap');
      const aWrap = panel.querySelector('.adr-age-wrap');
      const wInp = panel.querySelector('.adr-weight-inp');
      const aSel = panel.querySelector('.adr-age-sel');
      const out = panel.querySelector('.adr-result');
      const update = () => {
        const mode = modeSel.value;
        wWrap.style.display = mode === 'weight' ? 'flex' : 'none';
        aWrap.style.display = mode === 'age' ? 'flex' : 'none';
        if (mode === 'weight') {
          const w = Math.max(2, Math.min(120, parseFloat(wInp.value) || 20));
          const exact = Math.min(0.5, +(w * 0.01).toFixed(2));
          let tier = 'מתחת ל-15 ק״ג: לפי משקל מדויק (0.01 מ״ל/ק״ג)';
          if (w >= 15 && w < 30) tier = 'מדרגת משקל 15–30 ק״ג: 0.15 מ״ל (או אפי-פן ילדים 0.15 מ״ג)';
          else if (w >= 30 && w < 50) tier = 'מדרגת משקל ≥30 ק״ג: 0.30 מ״ל (או אפי-פן מבוגרים 0.3 מ״ג)';
          else if (w >= 50) tier = 'מבוגר / ≥50 ק״ג: 0.3–0.5 מ״ל (מקסימום 0.5 מ״ל למנה)';
          out.innerHTML = `
            <strong style="color:var(--status-danger); font-size:1.05rem;">מינון מחושב: ${exact} מ״ל אדרנלין 1:1000 בהזרקה IM בקדמת הירך</strong>
            <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:4px;">
              חישוב: 0.01 מ״ל × ${w} ק״ג (מקסימום 0.5 מ״ל למנה).<br/>
              <strong>מדרגה חלופית / אפי-פן:</strong> ${tier}.<br/>
              <strong>חזרה:</strong> בהיעדר שיפור ניתן לחזור על אותה מנה כעבור 5–15 דקות בהוראת רופא/מד״א.
            </div>`;
        } else {
          const val = aSel.value;
          out.innerHTML = `
            <strong style="color:var(--status-danger); font-size:1.05rem;">מינון לפי גיל: ${val} מ״ל אדרנלין 1:1000 בהזרקה IM בקדמת הירך</strong>
            <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:4px;">
              הערה: ישנה עדיפות לחישוב לפי משקל כשהוא ידוע. לעולם אין להזריק SC!
            </div>`;
        }
      };
      modeSel.addEventListener('change', update);
      wInp.addEventListener('input', update);
      aSel.addEventListener('change', update);
      update();
    });

    // Steroids Helper
    container.querySelectorAll('[data-tool="steroid"]').forEach(panel => {
      const rSel = panel.querySelector('.st-route-sel');
      const bgSel = panel.querySelector('.st-bg-sel');
      const out = panel.querySelector('.st-result');
      const update = () => {
        const bg = bgSel.value === 'yes';
        const rt = rSel.value;
        if (bg) {
          out.innerHTML = `<strong style="color:var(--status-danger);">אין לתת חיסונים חיים-מוחלשים!</strong><br/>במטופלים עם דיכוי חיסוני עקב מחלת רקע: ניתן לשקול מתן תרכיבים חיים-מוחלשים <strong>3 חודשים</strong> לאחר הפסקת הטיפול, בתנאי שיש הפוגה במחלת הרקע (מומלץ לבדוק נוגדנים קודם). חיסונים מומתים מותרים.`;
          return;
        }
        if (rt === 'local' || rt === 'low') {
          out.innerHTML = `<strong style="color:var(--status-safe);">מותר לתת את כל החיסונים — מומתים וחיים-מוחלשים!</strong><br/>טיפול מקומי (ללא עדות לדיכוי סיסטמי), תחליפי או מינון נמוך-בינוני אינו מונע חיסון חי-מוחלש.`;
        } else if (rt === 'high_short') {
          out.innerHTML = `<strong style="color:var(--status-warn);">ניתן לחסן בחי-מוחלש לאחר הפסקת הטיפול — אך עדיף לדחות בשבועיים.</strong><br/>חיסונים מומתים מותרים ללא דחייה.`;
        } else {
          out.innerHTML = `<strong style="color:var(--status-danger);">מינון מדכא חיסון — יש להימנע מחיסונים חיים-מוחלשים!</strong><br/>ניתן לתת חיסונים חיים-מוחלשים (MMR, MMRV, BCG, OPV) <strong>חודש אחד לפחות</strong> לאחר סיום/הפסקת הסטרואידים. כל התרכיבים המומתים מותרים כרגיל!`;
        }
      };
      rSel.addEventListener('change', update);
      bgSel.addEventListener('change', update);
      update();
    });

    // IG Table Lookup
    container.querySelectorAll('[data-tool="ig"]').forEach(panel => {
      const inp = panel.querySelector('.ig-search-inp');
      const tbody = panel.querySelector('.ig-tbody');
      const renderRows = () => {
        const q = (inp.value || '').trim().toLowerCase();
        const filtered = DATA.igTable.filter(row =>
          !q || row.name.toLowerCase().includes(q) || String(row.months).includes(q) || row.category.includes(q)
        );
        tbody.innerHTML = filtered.map(r => `
          <tr>
            <td class="align-right"><strong>${r.name}</strong></td>
            <td><span dir="ltr">${r.route}</span></td>
            <td><span dir="ltr">${r.dose}</span></td>
            <td><span class="badge ${r.months === 0 ? 'badge-safe' : r.months >= 8 ? 'badge-danger' : 'badge-warn'}">${r.months === 0 ? '0 (ללא המתנה)' : r.months + ' חודשים'}</span></td>
          </tr>
        `).join('') || '<tr><td colspan="4">לא נמצאו תוצאות</td></tr>';
      };
      inp.addEventListener('input', renderRows);
      renderRows();
    });
  }

  function wireStudyInteractions() {
    const article = document.getElementById('study-article');
    article.querySelectorAll('[data-cohort]').forEach(btn => {
      btn.addEventListener('click', () => {
        scheduleCohortFilter = btn.dataset.cohort;
        renderStudyModule();
      });
    });
    article.querySelectorAll('[data-vax-info]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedVaxCode = btn.dataset.vaxInfo;
        const vax = DATA.vaccineCatalog[selectedVaxCode];
        const drawer = document.getElementById('vax-detail-drawer');
        if (vax && drawer) {
          drawer.innerHTML = `
            <div>
              <strong style="font-size:1.02rem; color:var(--brand-primary);">${vax.code} — ${vax.hebrew} (${vax.english})</strong>
              <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:4px;">
                <strong>סוג:</strong> ${vax.type} &nbsp;|&nbsp; <strong>דרך מתן:</strong> ${vax.route}
              </div>
              <p style="font-size:0.9rem; margin-top:6px;">${vax.notes}</p>
            </div>`;
        }
      });
    });
    article.querySelectorAll('[data-catchup]').forEach(btn => {
      btn.addEventListener('click', () => {
        catchupTab = btn.dataset.catchup;
        renderStudyModule();
      });
    });
    wireAllTools(article);
  }

  // ==========================================================================
  // Tools Standalone View
  // ==========================================================================
  function renderToolsView() {
    const container = document.getElementById('tools-container');
    container.innerHTML = `
      <div class="surface-card">${buildRsvCalculatorHtml('tools')}</div>
      <div class="surface-card">${buildAdrenalineCalcHtml('tools')}</div>
      <div class="surface-card tool-span-full">${buildSteroidHelperHtml('tools')}</div>
      <div class="surface-card tool-span-full">${buildIgLookupHtml('tools')}</div>
    `;
    wireAllTools(container);
  }

  // ==========================================================================
  // Games Arena — Selector + 5 Distinct Clinical Games
  // ==========================================================================
  function renderGamesSelector() {
    const sel = document.getElementById('games-selector');
    sel.innerHTML = GAMES_META.filter(g => !g.isEscape).map(g => `
      <button class="game-tile ${currentGame === g.id ? 'active' : ''}" data-pick-game="${g.id}">
        <div>
          <span class="badge ${currentGame === g.id ? 'badge-teal' : 'badge-neutral'}" style="margin-bottom:6px;">${g.badge}</span>
          <div class="game-tile-title">${g.title}</div>
          <div class="game-tile-desc">${g.desc}</div>
        </div>
      </button>
    `).join('');

    sel.querySelectorAll('[data-pick-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentGame = btn.dataset.pickGame;
        renderGamesSelector();
        renderActiveGame();
      });
    });
  }

  function renderActiveGame() {
    if (currentGame === 'clinic') renderClinicGame();
    else if (currentGame === 'triage') renderTriageGame();
    else if (currentGame === 'anaphylaxis') renderAnaphylaxisGame();
    else if (currentGame === 'timing') renderTimingGame();
    else if (currentGame === 'sort') renderSortGame();
  }

  // ---------- GAME 1: Tipat Halav Clinic ----------
  function renderClinicGame() {
    const stage = document.getElementById('game-stage');
    const cases = DATA.clinicCases;
    if (clinicState.idx >= cases.length) {
      unlockBadge('clinic_pro');
      stage.innerHTML = `
        <div class="callout callout-safe" style="text-align:center; padding:32px;">
          <h3 style="font-size:1.45rem; margin-bottom:10px;">כל הכבוד! השלמתם את משמרת טיפת החלב</h3>
          <p style="margin-bottom:18px;">ציון במשמרת: <strong>${clinicState.score} מתוך ${cases.length}</strong> מקרים מדויקים.</p>
          <button id="clinic-restart" class="btn btn-primary">שחק משמרת נוספת</button>
        </div>`;
      document.getElementById('clinic-restart').addEventListener('click', () => {
        clinicState = { idx: 0, selectedVax: new Set(), selectedSite: null, submitted: false, score: 0 };
        renderClinicGame();
      });
      return;
    }

    const c = cases[clinicState.idx];
    const allVaxOptions = ['HBV', 'DTaP', 'Tdap', 'IPV', 'Hib', 'PCV20', 'Rota', 'MMR', 'Var', 'HAV', 'HPV', 'RSV', 'Flu'];

    stage.innerHTML = `
      <div class="game-topbar">
        <div>
          <span class="badge badge-teal">משחק 1 • מרפאת טיפת חלב</span>
          <h3 style="margin-top:4px;">${c.title}</h3>
        </div>
        <div class="badge badge-neutral">מקרה ${clinicState.idx + 1} מתוך ${cases.length} • ציון: ${clinicState.score}</div>
      </div>

      <div class="patient-chart">
        <div class="patient-chart-head">
          <strong>${c.patient}</strong>
          <span class="badge badge-warn">תאריך לידה: ${c.dob}</span>
        </div>
        <div style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:6px;"><strong>מסגרת:</strong> ${c.setting}</div>
        <p style="font-size:0.93rem;">${c.history}</p>
      </div>

      <div style="margin-bottom:18px;">
        <strong style="display:block; margin-bottom:8px;">שלב 1 — ${c.prompt}</strong>
        <div class="vax-toggle-grid">
          ${allVaxOptions.map(code => {
            const isSel = clinicState.selectedVax.has(code);
            const isExp = c.expectedVaccines.includes(code);
            let cls = 'vax-toggle';
            if (!clinicState.submitted) {
              if (isSel) cls += ' selected';
            } else {
              if (isSel && isExp) cls += ' correct-hit';
              else if (!isSel && isExp) cls += ' missed-hit';
              else if (isSel && !isExp) cls += ' wrong-hit';
            }
            return `<button type="button" class="${cls}" data-vax-pick="${code}" ${clinicState.submitted ? 'disabled' : ''}>${code} (${DATA.vaccineCatalog[code].hebrew})</button>`;
          }).join('')}
        </div>
      </div>

      <div style="margin-bottom:18px;">
        <div class="game-visual-banner contain">
          <img src="assets/images/injection-sites.jpg" alt="מפת אתרי הזרקה בילדים" />
          <div>
            <strong style="display:block; margin-bottom:4px;">שלב 2 — ${c.siteQuestion}</strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);">היעזרו באיור האנטומי לבחירת השריר/דרך המתן המדויקת בהתאם לגיל הילד ולסוג התרכיב.</span>
          </div>
        </div>
        <div class="choice-grid">
          ${c.siteOptions.map(opt => {
            let cls = 'choice-btn';
            if (!clinicState.submitted && clinicState.selectedSite === opt.id) cls += ' selected';
            if (clinicState.submitted) {
              if (opt.correct) cls += ' correct';
              else if (clinicState.selectedSite === opt.id) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-site-pick="${opt.id}" ${clinicState.submitted ? 'disabled' : ''}>${opt.label}</button>`;
          }).join('')}
        </div>
      </div>

      ${!clinicState.submitted ? `
        <button id="clinic-submit" class="btn btn-primary" ${(clinicState.selectedVax.size === 0 || !clinicState.selectedSite) ? 'disabled style="opacity:0.55;"' : ''}>
          בדיקת בחירות והגשת תכנית חיסון
        </button>
      ` : renderClinicFeedback(c)}
    `;

    if (!clinicState.submitted) {
      stage.querySelectorAll('[data-vax-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.vaxPick;
          if (clinicState.selectedVax.has(code)) clinicState.selectedVax.delete(code);
          else clinicState.selectedVax.add(code);
          renderClinicGame();
        });
      });
      stage.querySelectorAll('[data-site-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          clinicState.selectedSite = btn.dataset.sitePick;
          renderClinicGame();
        });
      });
      const sub = document.getElementById('clinic-submit');
      if (sub) {
        sub.addEventListener('click', () => {
          if (clinicState.selectedVax.size === 0 || !clinicState.selectedSite) return;
          clinicState.submitted = true;
          const vaxOk = c.expectedVaccines.length === clinicState.selectedVax.size &&
            c.expectedVaccines.every(v => clinicState.selectedVax.has(v));
          const siteOk = c.siteOptions.find(o => o.id === clinicState.selectedSite)?.correct;
          const allOk = vaxOk && siteOk;
          if (allOk) clinicState.score += 1;
          addScore(allOk, 20);
          renderClinicGame();
        });
      }
    } else {
      document.getElementById('clinic-next').addEventListener('click', () => {
        clinicState.idx += 1;
        clinicState.selectedVax = new Set();
        clinicState.selectedSite = null;
        clinicState.submitted = false;
        renderClinicGame();
      });
    }
  }

  function renderClinicFeedback(c) {
    const vaxOk = c.expectedVaccines.length === clinicState.selectedVax.size &&
      c.expectedVaccines.every(v => clinicState.selectedVax.has(v));
    const siteOk = c.siteOptions.find(o => o.id === clinicState.selectedSite)?.correct;
    const ok = vaxOk && siteOk;
    return `
      <div class="feedback-banner ${ok ? 'ok' : 'bad'}">
        <h4>${ok ? 'מצוין! החלטה סיעודית מדויקת (+20 נק׳)' : 'יש אי-דיוק בחלק מהבחירות — בדקו את הסימון למעלה'}</h4>
        <p><strong>החיסונים הנדרשים היום:</strong> ${c.expectedVaccines.join(', ')}</p>
        <p style="margin-top:6px;">${c.explanation}</p>
        <div class="feedback-actions">
          <button id="clinic-next" class="btn btn-primary btn-sm">למטופל הבא ←</button>
        </div>
      </div>
    `;
  }

  // ---------- GAME 2: Clinical Triage ----------
  function renderTriageGame() {
    const stage = document.getElementById('game-stage');
    const list = DATA.triageCases;
    if (triageState.idx >= list.length) {
      if (triageState.score >= 8) unlockBadge('triage_pro');
      stage.innerHTML = `
        <div class="callout callout-safe" style="text-align:center; padding:32px;">
          <h3 style="font-size:1.45rem; margin-bottom:10px;">סיימתם את סבב הטריאז׳ הקליני!</h3>
          <p style="margin-bottom:18px;">עניתם נכון על <strong>${triageState.score} מתוך ${list.length}</strong> מקרים.</p>
          <button id="triage-restart" class="btn btn-primary">שחק סבב חדש</button>
        </div>`;
      document.getElementById('triage-restart').addEventListener('click', () => {
        triageState = { idx: 0, answered: false, picked: null, score: 0 };
        renderTriageGame();
      });
      return;
    }

    const item = list[triageState.idx];
    const pickedOpt = item.options.find(o => o.id === triageState.picked);

    stage.innerHTML = `
      <div class="game-topbar">
        <div>
          <span class="badge badge-teal">משחק 2 • טריאז׳ קליני</span>
          <h3 style="margin-top:4px;">מחסנים, דוחים או לא מחסנים?</h3>
        </div>
        <div class="badge badge-neutral">מקרה ${triageState.idx + 1} / ${list.length} • ציון: ${triageState.score}</div>
      </div>

      <div class="patient-chart">
        <span class="badge badge-warn" style="margin-bottom:10px;">${item.tag}</span>
        <p style="font-size:1.02rem; font-weight:500;">${item.scenario}</p>
      </div>

      <div class="choice-grid" style="grid-template-columns:1fr;">
        ${item.options.map(opt => {
          let cls = 'choice-btn';
          if (triageState.answered) {
            if (opt.correct) cls += ' correct';
            else if (triageState.picked === opt.id) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-triage-opt="${opt.id}" ${triageState.answered ? 'disabled' : ''}>${opt.label}</button>`;
        }).join('')}
      </div>

      ${triageState.answered ? `
        <div class="feedback-banner ${pickedOpt.correct ? 'ok' : 'bad'}">
          <h4>${pickedOpt.correct ? 'תשובה נכונה! (+15 נק׳)' : 'לא מדויק — הנה ההנחיה המחייבת:'}</h4>
          <p>${item.explanation}</p>
          <div class="feedback-actions">
            <button id="triage-next" class="btn btn-primary btn-sm">למקרה הבא ←</button>
          </div>
        </div>
      ` : ''}
    `;

    if (!triageState.answered) {
      stage.querySelectorAll('[data-triage-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          triageState.picked = btn.dataset.triageOpt;
          triageState.answered = true;
          const ok = item.options.find(o => o.id === triageState.picked)?.correct;
          if (ok) triageState.score += 1;
          addScore(ok, 15);
          renderTriageGame();
        });
      });
    } else {
      document.getElementById('triage-next').addEventListener('click', () => {
        triageState.idx += 1;
        triageState.answered = false;
        triageState.picked = null;
        renderTriageGame();
      });
    }
  }

  // ---------- GAME 3: Code Anaphylaxis ----------
  function renderAnaphylaxisGame() {
    const stage = document.getElementById('game-stage');
    const modeBar = `
      <div class="game-topbar">
        <div>
          <span class="badge badge-danger">משחק 3 • קוד אנפילקסיס!</span>
          <h3 style="margin-top:4px;">אבחנה מבדלת וסימולציית חירום</h3>
        </div>
        <div class="segmented-bar" style="margin:0;">
          <button class="seg-btn ${anaState.mode === 'diff' ? 'active' : ''}" data-ana-mode="diff">שלב א׳: אבחנה מבדלת (4 מקרים)</button>
          <button class="seg-btn ${anaState.mode === 'code' ? 'active' : ''}" data-ana-mode="code">שלב ב׳: סימולציית חדר חירום (4 צעדים)</button>
        </div>
      </div>
    `;

    if (anaState.mode === 'diff') {
      const list = DATA.anaphylaxisDiffCases;
      if (anaState.diffIdx >= list.length) {
        stage.innerHTML = `${modeBar}
          <div class="callout callout-safe" style="text-align:center; padding:28px;">
            <h3>סיימתם את שלב האבחנה המבדלת!</h3>
            <p style="margin:10px 0 18px;">כעת עברו לסימולציית חדר החירום (שלב ב׳) לתרגול מלא של אלגוריתם האדרנלין.</p>
            <button id="go-ana-code" class="btn btn-warm">מעבר לסימולציית חירום ←</button>
          </div>`;
        wireAnaModeBar(stage);
        document.getElementById('go-ana-code').addEventListener('click', () => {
          anaState.mode = 'code';
          renderAnaphylaxisGame();
        });
        return;
      }

      const c = list[anaState.diffIdx];
      const dxOptions = [
        { id: 'anaphylaxis', label: 'אנפילקסיס (תגובה מסכנת חיים)' },
        { id: 'syncope', label: 'עילפון ואזו-וגאלי (Syncope)' },
        { id: 'anxiety', label: 'תגובת חרדה (היפרוונטילציה)' },
        { id: 'allergy', label: 'תגובה אלרגית מיידית מבודדת (לא אנפילקסיס)' }
      ];

      stage.innerHTML = `${modeBar}
        <div class="patient-chart">
          <div class="patient-chart-head">
            <strong>${c.patient}</strong>
            <span class="badge badge-neutral">מקרה ${anaState.diffIdx + 1} / ${list.length}</span>
          </div>
          <div class="vitals-strip">
            <div class="vital-box"><span>עיתוי הופעה</span><strong>${c.onset}</strong></div>
            <div class="vital-box"><span>עור וריריות</span><strong>${c.skin}</strong></div>
            <div class="vital-box"><span>נשימה</span><strong>${c.breathing}</strong></div>
            <div class="vital-box"><span>לב וכלי דם</span><strong>${c.cv}</strong></div>
            <div class="vital-box"><span>תסמינים נוספים</span><strong>${c.other}</strong></div>
          </div>
        </div>

        <strong style="display:block; margin-bottom:8px;">מהי האבחנה הקלינית הסבירה ביותר?</strong>
        <div class="choice-grid">
          ${dxOptions.map(o => {
            let cls = 'choice-btn';
            if (anaState.diffAnswered) {
              if (o.id === c.correctDx) cls += ' correct';
              else if (anaState.diffPicked === o.id) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-ana-dx="${o.id}" ${anaState.diffAnswered ? 'disabled' : ''}>${o.label}</button>`;
          }).join('')}
        </div>

        ${anaState.diffAnswered ? `
          <div class="feedback-banner ${anaState.diffPicked === c.correctDx ? 'ok' : 'bad'}">
            <h4>${anaState.diffPicked === c.correctDx ? 'אבחון מדויק! (+15 נק׳)' : 'שימו לב למדדי המוניטור:'}</h4>
            <p>${c.explanation}</p>
            <p style="margin-top:6px;"><strong>פעולה סיעודית מיידית:</strong> ${c.correctAction}</p>
            <div class="feedback-actions">
              <button id="ana-diff-next" class="btn btn-primary btn-sm">למקרה הבא ←</button>
            </div>
          </div>
        ` : ''}
      `;

      wireAnaModeBar(stage);
      if (!anaState.diffAnswered) {
        stage.querySelectorAll('[data-ana-dx]').forEach(btn => {
          btn.addEventListener('click', () => {
            anaState.diffPicked = btn.dataset.anaDx;
            anaState.diffAnswered = true;
            const ok = anaState.diffPicked === c.correctDx;
            if (ok) anaState.score += 1;
            addScore(ok, 15);
            renderAnaphylaxisGame();
          });
        });
      } else {
        document.getElementById('ana-diff-next').addEventListener('click', () => {
          anaState.diffIdx += 1;
          anaState.diffAnswered = false;
          anaState.diffPicked = null;
          renderAnaphylaxisGame();
        });
      }
    } else {
      // Code Blue / Anaphylaxis step-by-step simulation
      const steps = DATA.anaphylaxisCodeSteps;
      if (anaState.codeIdx >= steps.length) {
        unlockBadge('code_hero');
        stage.innerHTML = `${modeBar}
          <div class="callout callout-safe" style="text-align:center; padding:32px;">
            <h3 style="font-size:1.45rem; margin-bottom:10px;">המטופל יוצב ופונה בבטחה לבית החולים!</h3>
            <p style="margin-bottom:18px;">השלמתם את אלגוריתם החירום המלא לאנפילקסיס (נספח 1 + נספח 2) וזכיתם באות <strong>גיבור/ת קוד אנפילקסיס</strong>.</p>
            <button id="ana-code-restart" class="btn btn-primary">תרגל סימולציה מחדש</button>
          </div>`;
        wireAnaModeBar(stage);
        document.getElementById('ana-code-restart').addEventListener('click', () => {
          anaState.codeIdx = 0;
          anaState.codeAnswered = false;
          anaState.codePicked = null;
          renderAnaphylaxisGame();
        });
        return;
      }

      const st = steps[anaState.codeIdx];
      stage.innerHTML = `${modeBar}
        <div class="game-visual-banner contain" style="background:var(--status-danger-soft); border-color:var(--status-danger-border);">
          <img src="assets/images/anaphylaxis-kit.svg" alt="ערכת חירום לאנפילקסיס" />
          <div>
            <strong style="display:block; color:var(--status-danger); margin-bottom:4px;">שלב ${st.step} מתוך ${steps.length} בסימולציית החירום:</strong>
            <p style="font-size:0.93rem; color:var(--text-primary);">${st.situation}</p>
          </div>
        </div>
        <strong style="display:block; margin-bottom:8px;">${st.question}</strong>
        <div class="choice-grid" style="grid-template-columns:1fr;">
          ${st.options.map((o, idx) => {
            let cls = 'choice-btn';
            if (anaState.codeAnswered) {
              if (o.correct) cls += ' correct';
              else if (anaState.codePicked === idx) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-ana-step="${idx}" ${anaState.codeAnswered ? 'disabled' : ''}>${o.label}</button>`;
          }).join('')}
        </div>
        ${anaState.codeAnswered ? `
          <div class="feedback-banner ${st.options[anaState.codePicked].correct ? 'ok' : 'bad'}">
            <h4>${st.options[anaState.codePicked].correct ? 'ביצוע מדויק! (+20 נק׳)' : 'טעות קריטית בניהול החירום — בדקו את הנוהל:'}</h4>
            <p>${st.explanation}</p>
            <div class="feedback-actions">
              <button id="ana-code-next" class="btn btn-warm btn-sm">לשלב הבא בחירום ←</button>
            </div>
          </div>
        ` : ''}
      `;
      wireAnaModeBar(stage);
      if (!anaState.codeAnswered) {
        stage.querySelectorAll('[data-ana-step]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.anaStep);
            anaState.codePicked = idx;
            anaState.codeAnswered = true;
            addScore(st.options[idx].correct, 20);
            renderAnaphylaxisGame();
          });
        });
      } else {
        document.getElementById('ana-code-next').addEventListener('click', () => {
          anaState.codeIdx += 1;
          anaState.codeAnswered = false;
          anaState.codePicked = null;
          renderAnaphylaxisGame();
        });
      }
    }
  }

  function wireAnaModeBar(stage) {
    stage.querySelectorAll('[data-ana-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        anaState.mode = btn.dataset.anaMode;
        renderAnaphylaxisGame();
      });
    });
  }

  // ---------- GAME 4: Timing, Catch-Up & IG Puzzle ----------
  function renderTimingGame() {
    const stage = document.getElementById('game-stage');
    const list = DATA.timingPuzzles;
    if (timingState.idx >= list.length) {
      stage.innerHTML = `
        <div class="callout callout-safe" style="text-align:center; padding:32px;">
          <h3 style="font-size:1.45rem; margin-bottom:10px;">סיימתם את פאזל התזמון והאימונוגלובולינים!</h3>
          <p style="margin-bottom:18px;">ציון סופי: <strong>${timingState.score} מתוך ${list.length}</strong>.</p>
          <button id="timing-restart" class="btn btn-primary">שחק שוב</button>
        </div>`;
      document.getElementById('timing-restart').addEventListener('click', () => {
        timingState = { idx: 0, answered: false, picked: null, score: 0 };
        renderTimingGame();
      });
      return;
    }

    const q = list[timingState.idx];
    stage.innerHTML = `
      <div class="game-topbar">
        <div>
          <span class="badge badge-teal">משחק 4 • פאזל התזמון וה-IG</span>
          <h3 style="margin-top:4px;">מרווחים, תקופת החסד ומוצרי דם</h3>
        </div>
        <div class="badge badge-neutral">חידה ${timingState.idx + 1} / ${list.length} • ציון: ${timingState.score}</div>
      </div>

      <div class="patient-chart">
        <span class="badge badge-teal" style="margin-bottom:10px;">${q.category}</span>
        <p style="font-size:1.02rem; font-weight:500;">${q.question}</p>
      </div>

      <div class="choice-grid" style="grid-template-columns:1fr;">
        ${q.options.map((opt, idx) => {
          let cls = 'choice-btn';
          if (timingState.answered) {
            if (opt.correct) cls += ' correct';
            else if (timingState.picked === idx) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-tp-opt="${idx}" ${timingState.answered ? 'disabled' : ''}>${opt.label}</button>`;
        }).join('')}
      </div>

      ${timingState.answered ? `
        <div class="feedback-banner ${q.options[timingState.picked].correct ? 'ok' : 'bad'}">
          <h4>${q.options[timingState.picked].correct ? 'בול! (+15 נק׳)' : 'שימו לב לכלל התזמון:'}</h4>
          <p>${q.explanation}</p>
          <div class="feedback-actions">
            <button id="tp-next" class="btn btn-primary btn-sm">לחידה הבאה ←</button>
          </div>
        </div>
      ` : ''}
    `;

    if (!timingState.answered) {
      stage.querySelectorAll('[data-tp-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.tpOpt);
          timingState.picked = idx;
          timingState.answered = true;
          const ok = q.options[idx].correct;
          if (ok) timingState.score += 1;
          addScore(ok, 15);
          renderTimingGame();
        });
      });
    } else {
      document.getElementById('tp-next').addEventListener('click', () => {
        timingState.idx += 1;
        timingState.answered = false;
        timingState.picked = null;
        renderTimingGame();
      });
    }
  }

  // ---------- GAME 5: Vaccine Classification + Cold Chain Fridge Audit ----------
  function renderSortGame() {
    const stage = document.getElementById('game-stage');
    const modeBar = `
      <div class="game-topbar">
        <div>
          <span class="badge badge-teal">משחק 5 • מיון תרכיבים ושרשרת קור</span>
          <h3 style="margin-top:4px;">סיווג תרכיבים + ביקורת מרפאה ומקרר</h3>
        </div>
        <div class="segmented-bar" style="margin:0;">
          <button class="seg-btn ${sortState.mode === 'classify' ? 'active' : ''}" data-sort-mode="classify">מרוץ סיווג תרכיבים (18)</button>
          <button class="seg-btn ${sortState.mode === 'fridge' ? 'active' : ''}" data-sort-mode="fridge">ביקורת מקרר ועמדת חיסון (8 תחנות)</button>
        </div>
      </div>
    `;

    if (sortState.mode === 'classify') {
      const items = DATA.sortVaccines;
      if (sortState.idx >= items.length) {
        stage.innerHTML = `${modeBar}
          <div class="callout callout-safe" style="text-align:center; padding:32px;">
            <h3>סיימתם למיין את כל 18 התרכיבים!</h3>
            <p style="margin:10px 0 18px;">ציון: <strong>${sortState.score} מתוך ${items.length}</strong>. נסו גם את ביקורת מקרר החיסונים!</p>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <button id="sort-restart" class="btn btn-secondary">מיין מחדש</button>
              <button id="go-fridge" class="btn btn-primary">לביקורת מקרר החיסונים ←</button>
            </div>
          </div>`;
        wireSortModeBar(stage);
        document.getElementById('sort-restart').addEventListener('click', () => {
          sortState.idx = 0; sortState.score = 0; sortState.answered = false; sortState.picked = null;
          renderSortGame();
        });
        document.getElementById('go-fridge').addEventListener('click', () => {
          sortState.mode = 'fridge';
          renderSortGame();
        });
        return;
      }

      const item = items[sortState.idx];
      const buckets = [
        { id: 'live', label: 'חי-מוחלש (נגיפי או חיידקי)' },
        { id: 'inactivated', label: 'מומת שלם (נגיפי/חיידקי)' },
        { id: 'conjugated', label: 'חיידקי מצומד (Conjugated)' },
        { id: 'toxoid_sub', label: 'טוקסואיד / תת-יחידה (Sub-unit)' },
        { id: 'recomb_mrna', label: 'הנדסה גנטית או mRNA' }
      ];

      stage.innerHTML = `${modeBar}
        <div class="patient-chart" style="text-align:center;">
          <span class="badge badge-neutral" style="margin-bottom:10px;">תרכיב ${sortState.idx + 1} מתוך ${items.length} • ציון: ${sortState.score}</span>
          <h3 style="font-size:1.35rem; color:var(--brand-primary);">${item.name}</h3>
          <p style="color:var(--text-secondary); margin-top:6px;">לאיזו משפחת תרכיבים שייך חיסון זה לפי פרק "הוראות כלליות"?</p>
        </div>

        <div class="choice-grid">
          ${buckets.map(b => {
            let cls = 'choice-btn';
            if (sortState.answered) {
              if (b.id === item.bucket) cls += ' correct';
              else if (sortState.picked === b.id) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-bucket="${b.id}" ${sortState.answered ? 'disabled' : ''}>${b.label}</button>`;
          }).join('')}
        </div>

        ${sortState.answered ? `
          <div class="feedback-banner ${sortState.picked === item.bucket ? 'ok' : 'bad'}">
            <h4>${sortState.picked === item.bucket ? 'סיווג נכון! (+10 נק׳)' : 'סיווג לא מדויק'}</h4>
            <p><strong>${item.name}:</strong> ${item.detail}.</p>
            <div class="feedback-actions">
              <button id="sort-next" class="btn btn-primary btn-sm">לתרכיב הבא ←</button>
            </div>
          </div>
        ` : ''}
      `;
      wireSortModeBar(stage);
      if (!sortState.answered) {
        stage.querySelectorAll('[data-bucket]').forEach(btn => {
          btn.addEventListener('click', () => {
            sortState.picked = btn.dataset.bucket;
            sortState.answered = true;
            const ok = sortState.picked === item.bucket;
            if (ok) sortState.score += 1;
            addScore(ok, 10);
            renderSortGame();
          });
        });
      } else {
        document.getElementById('sort-next').addEventListener('click', () => {
          sortState.idx += 1; sortState.answered = false; sortState.picked = null;
          renderSortGame();
        });
      }
    } else {
      // Cold Chain & Clinic Audit
      const items = DATA.fridgeAuditItems;
      const totalErrors = items.filter(i => i.isError).length;
      const flagged = sortState.fridgeFlagged;

      stage.innerHTML = `${modeBar}
        <div class="game-visual-banner contain" style="background:var(--brand-primary-soft); border-color:var(--brand-primary-border);">
          <img src="assets/images/cold-chain-fridge.jpg" alt="מקרר חיסונים ייעודי" />
          <div>
            <strong style="display:block; color:var(--brand-primary); margin-bottom:4px;">משימת ביקורת איכות בטיפת חלב:</strong>
            <p style="font-size:0.9rem; color:var(--text-primary);">לפניכם 8 ממצאים ממקרר החיסונים ועמדת ההזרקה. <strong>סמנו בדיוק את ${totalErrors} הליקויים החורגים מתדריך משרד הבריאות</strong> (ולא את התחנות התקינות), ואז לחצו על "הגש דו״ח ביקורת".</p>
          </div>
        </div>

        <div class="fridge-grid">
          ${items.map(it => {
            const isFlag = flagged.has(it.id);
            let cls = 'fridge-slot';
            let statusTag = isFlag ? '<span class="badge badge-danger">סומן כליקוי</span>' : '<span class="badge badge-neutral">תקין</span>';
            if (!sortState.fridgeChecked) {
              if (isFlag) cls += ' flagged';
            } else {
              if (it.isError && isFlag) { cls += ' verified-bug'; statusTag = '<span class="badge badge-safe">✓ ליקוי שזוהה נכון</span>'; }
              else if (it.isError && !isFlag) { cls += ' false-alarm'; statusTag = '<span class="badge badge-warn">ליקוי שפוספס!</span>'; }
              else if (!it.isError && isFlag) { cls += ' false-alarm'; statusTag = '<span class="badge badge-danger">אזעקת שווא (התחנה תקינה)</span>'; }
              else { statusTag = '<span class="badge badge-safe">✓ תקין (נשאר לא מסומן)</span>'; }
            }
            return `
              <button type="button" class="${cls}" data-fridge-id="${it.id}" ${sortState.fridgeChecked ? 'disabled' : ''}>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
                  <strong style="font-size:0.93rem;">${it.title}</strong>
                  ${statusTag}
                </div>
                <p style="font-size:0.85rem; color:var(--text-secondary);">${it.desc}</p>
                ${sortState.fridgeChecked ? `<p style="font-size:0.82rem; margin-top:8px; padding-top:8px; border-top:1px solid var(--border-subtle); color:var(--text-primary);">${it.reason}</p>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        ${!sortState.fridgeChecked ? `
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; margin-top:14px;">
            <button id="fridge-submit" class="btn btn-primary">הגש דו״ח ביקורת (סומנו ${flagged.size})</button>
          </div>
        ` : (() => {
          const perfect = items.every(it => it.isError === flagged.has(it.id));
          return `
            <div class="feedback-banner ${perfect ? 'ok' : 'bad'}">
              <h4>${perfect ? 'ביקורת מושלמת! זיהיתם את כל 5 הליקויים ללא אזעקות שווא (+30 נק׳)' : 'בדקו את ההסברים בכל תחנה למעלה'}</h4>
              <div class="feedback-actions">
                <button id="fridge-reset" class="btn btn-secondary btn-sm">אפס ביקורת ונסה שוב</button>
              </div>
            </div>
          `;
        })()}
      `;

      wireSortModeBar(stage);
      if (!sortState.fridgeChecked) {
        stage.querySelectorAll('[data-fridge-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.fridgeId;
            if (flagged.has(id)) flagged.delete(id);
            else flagged.add(id);
            renderSortGame();
          });
        });
        document.getElementById('fridge-submit').addEventListener('click', () => {
          sortState.fridgeChecked = true;
          const perfect = items.every(it => it.isError === flagged.has(it.id));
          if (perfect) {
            addScore(true, 30);
            unlockBadge('fridge_pro');
          } else {
            addScore(false, 0);
          }
          renderSortGame();
        });
      } else {
        document.getElementById('fridge-reset').addEventListener('click', () => {
          sortState.fridgeFlagged = new Set();
          sortState.fridgeChecked = false;
          renderSortGame();
        });
      }
    }
  }

  function wireSortModeBar(stage) {
    stage.querySelectorAll('[data-sort-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        sortState.mode = btn.dataset.sortMode;
        renderSortGame();
      });
    });
  }

  // ==========================================================================
  // Intro Video — Collapsible Card with localStorage Persistence
  // ==========================================================================
  function initIntroVideo() {
    const STORAGE_KEY = 'pedi_vax_intro_video_hidden_v1';
    const section = document.getElementById('intro-video-section');
    const collapsedBar = document.getElementById('intro-video-collapsed-bar');
    const hideBtn = document.getElementById('intro-video-hide-btn');
    const showBtn = document.getElementById('intro-video-show-btn');
    const video = document.getElementById('intro-video-player');
    if (!section || !collapsedBar || !hideBtn || !showBtn) return;

    function applyState(isHidden, moveFocus) {
      section.classList.toggle('is-collapsed', isHidden);
      collapsedBar.hidden = !isHidden;
      hideBtn.setAttribute('aria-expanded', String(!isHidden));
      showBtn.setAttribute('aria-expanded', String(!isHidden));
      if (isHidden && video && !video.paused) {
        video.pause();
      }
      if (moveFocus) {
        (isHidden ? showBtn : hideBtn).focus();
      }
    }

    let initiallyHidden = false;
    try {
      initiallyHidden = localStorage.getItem(STORAGE_KEY) === '1';
    } catch (_) {
      initiallyHidden = false;
    }
    applyState(initiallyHidden, false);

    hideBtn.addEventListener('click', () => {
      try {
        localStorage.setItem(STORAGE_KEY, '1');
      } catch (_) {}
      applyState(true, true);
    });

    showBtn.addEventListener('click', () => {
      try {
        localStorage.setItem(STORAGE_KEY, '0');
      } catch (_) {}
      applyState(false, true);
    });
  }

  // ==========================================================================
  // Boot
  // ==========================================================================
  function init() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('[data-jump-view]').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.jumpView));
    });
    document.getElementById('reset-progress-btn').addEventListener('click', () => {
      if (confirm('לאפס את הניקוד, הרצף והיחידות שסומנו?')) {
        progress = { xp: 0, streak: 0, correctTotal: 0, completedModules: [], unlockedBadges: [] };
        saveProgress();
        renderHome();
      }
    });

    initIntroVideo();
    renderHome();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
