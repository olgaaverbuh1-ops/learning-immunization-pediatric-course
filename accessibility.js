/* ==========================================================================
   רכיב נגישות והצהרת נגישות — תקן ישראלי ת״י 5568 (WCAG 2.1 ברמת AA)
   ========================================================================== */

(function () {
  const A11Y_STORAGE_KEY = 'nursing_immunization_a11y_v1';

  const DEFAULT_PREFS = {
    fontScale: 100, // 85..150
    contrast: 'normal', // 'normal' | 'dark' | 'light'
    grayscale: false,
    highlightLinks: false,
    readableFont: false,
    stopMotion: false,
    bigCursor: false,
    focusRing: false
  };

  let prefs = loadPrefs();
  let panelOpen = false;
  let activeTab = 'tools'; // 'tools' | 'statement'
  let speaking = false;

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(A11Y_STORAGE_KEY);
      if (raw) {
        return Object.assign({}, DEFAULT_PREFS, JSON.parse(raw));
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_PREFS);
  }

  function savePrefs() {
    try {
      localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  function announce(msg) {
    const live = document.getElementById('a11y-live-region');
    if (!live) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 40);
  }

  function applyPrefs() {
    const html = document.documentElement;
    const body = document.body;
    html.style.fontSize = `${prefs.fontScale}%`;

    body.classList.toggle('a11y-contrast-dark', prefs.contrast === 'dark');
    body.classList.toggle('a11y-contrast-light', prefs.contrast === 'light');
    body.classList.toggle('a11y-grayscale', Boolean(prefs.grayscale));
    body.classList.toggle('a11y-highlight-links', Boolean(prefs.highlightLinks));
    body.classList.toggle('a11y-readable-font', Boolean(prefs.readableFont));
    body.classList.toggle('a11y-stop-motion', Boolean(prefs.stopMotion));
    body.classList.toggle('a11y-big-cursor', Boolean(prefs.bigCursor));
    body.classList.toggle('a11y-focus-ring', Boolean(prefs.focusRing));

    updatePanelControls();
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    speaking = false;
    const btn = document.getElementById('a11y-read-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = '<span>🔊</span><span>הקראת העמוד בקול</span>';
    }
  }

  function toggleSpeech() {
    if (!('speechSynthesis' in window)) {
      announce('הדפדפן אינו תומך בהקראה קולית');
      return;
    }
    if (speaking) {
      stopSpeech();
      announce('ההקראה הקולית הופסקה');
      return;
    }
    const activeView = document.querySelector('.app-view.active') || document.querySelector('main');
    if (!activeView) return;
    const text = (activeView.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2200);
    if (!text) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'he-IL';
    utter.rate = 0.98;
    utter.onend = () => stopSpeech();
    utter.onerror = () => stopSpeech();
    speaking = true;
    const btn = document.getElementById('a11y-read-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', 'true');
      btn.innerHTML = '<span>⏹</span><span>עצור הקראה קולית</span>';
    }
    window.speechSynthesis.speak(utter);
  }

  function mountWidget() {
    // Live region for screen readers
    if (!document.getElementById('a11y-live-region')) {
      const live = document.createElement('div');
      live.id = 'a11y-live-region';
      live.className = 'sr-only';
      live.setAttribute('aria-live', 'polite');
      live.setAttribute('aria-atomic', 'true');
      document.body.appendChild(live);
    }

    const wrapper = document.createElement('div');
    wrapper.id = 'a11y-widget-root';
    wrapper.innerHTML = `
      <button
        id="a11y-fab"
        class="a11y-fab"
        type="button"
        aria-label="פתיחת תפריט נגישות והצהרת נגישות (Alt+9)"
        aria-expanded="false"
        aria-controls="a11y-panel"
        title="נגישות (Alt+9)"
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="4.5" r="2"></circle>
          <path d="M5 8.5h14"></path>
          <path d="M12 8.5v5.5"></path>
          <path d="M12 14l-3.5 6"></path>
          <path d="M12 14l3.5 6"></path>
        </svg>
        <span class="a11y-fab-label">נגישות</span>
      </button>

      <div id="a11y-backdrop" class="a11y-backdrop" hidden></div>

      <aside
        id="a11y-panel"
        class="a11y-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-panel-title"
        hidden
      >
        <div class="a11y-panel-head">
          <div>
            <h2 id="a11y-panel-title">תפריט נגישות</h2>
            <span class="a11y-panel-sub">ת״י 5568 • WCAG 2.1 ברמת AA</span>
          </div>
          <button id="a11y-close-btn" type="button" class="a11y-close-btn" aria-label="סגירת תפריט נגישות">✕</button>
        </div>

        <div class="a11y-tabs" role="tablist" aria-label="לשוניות תפריט נגישות">
          <button id="a11y-tab-tools" type="button" role="tab" aria-selected="true" class="a11y-tab active" data-a11y-tab="tools">כלי נגישות</button>
          <button id="a11y-tab-statement" type="button" role="tab" aria-selected="false" class="a11y-tab" data-a11y-tab="statement">הצהרת וכללי הנגישות</button>
        </div>

        <div id="a11y-pane-tools" class="a11y-pane active" role="tabpanel" aria-labelledby="a11y-tab-tools">
          <div class="a11y-font-row">
            <span class="a11y-font-label">גודל גופן: <strong id="a11y-font-readout">100%</strong></span>
            <div class="a11y-font-btns">
              <button id="a11y-font-dec" type="button" class="a11y-mini-btn" aria-label="הקטנת גופן">א−</button>
              <button id="a11y-font-reset" type="button" class="a11y-mini-btn" aria-label="איפוס גודל גופן">100%</button>
              <button id="a11y-font-inc" type="button" class="a11y-mini-btn" aria-label="הגדלת גופן">א+</button>
            </div>
          </div>

          <div class="a11y-grid">
            <button type="button" class="a11y-toggle-btn" id="a11y-contrast-dark" aria-pressed="false">
              <span>◐</span><span>ניגודיות גבוהה (כהה)</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-contrast-light" aria-pressed="false">
              <span>☀</span><span>ניגודיות בהירה</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-grayscale" aria-pressed="false">
              <span>◑</span><span>גווני אפור</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-highlight-links" aria-pressed="false">
              <span>🔗</span><span>הדגשת קישורים וכפתורים</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-readable-font" aria-pressed="false">
              <span>Aa</span><span>גופן קריא ומרווח</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-stop-motion" aria-pressed="false">
              <span>⏸</span><span>עצירת אנימציות</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-big-cursor" aria-pressed="false">
              <span>↖</span><span>סמן עכבר מוגדל</span>
            </button>
            <button type="button" class="a11y-toggle-btn" id="a11y-focus-ring" aria-pressed="false">
              <span>▢</span><span>הדגשת מיקוד מקלדת</span>
            </button>
          </div>

          <button type="button" class="a11y-wide-btn" id="a11y-read-btn" aria-pressed="false">
            <span>🔊</span><span>הקראת העמוד בקול</span>
          </button>

          <div class="a11y-panel-footer">
            <button type="button" id="a11y-reset-all" class="btn btn-secondary btn-sm" style="width:100%;">איפוס כל הגדרות הנגישות</button>
            <p class="a11y-shortcut-note">קיצור מקלדת מהיר: <kbd>Alt</kbd> + <kbd>9</kbd> לפתיחה • <kbd>Esc</kbd> לסגירה</p>
          </div>
        </div>

        <div id="a11y-pane-statement" class="a11y-pane" role="tabpanel" aria-labelledby="a11y-tab-statement">
          <div class="a11y-statement-body">
            <h3>הצהרת נגישות וכללי הנגישות החלים באתר</h3>
            <p>
              אתר הלמידה <strong>"לומדים חיסונים בסיעוד"</strong> פועל להעניק חוויית לימוד שוויונית, מכבדת, נוחה ונגישה לכלל הסטודנטים והמשתמשים, לרבות אנשים עם מוגבלות, בהתאם להוראות <strong>חוק שוויון זכויות לאנשים עם מוגבלות, התשנ״ח-1998</strong>, <strong>תקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), תשע״ג-2013</strong>, ו<strong>התקן הישראלי ת״י 5568</strong> המבוסס על הנחיות <strong>WCAG 2.1 ברמת AA</strong>.
            </p>

            <h4>כללי והתאמות הנגישות המיושמים באתר:</h4>
            <ul class="a11y-rules-list">
              <li><strong>מבנה סמנטי ותקני:</strong> האתר כתוב ב-HTML5 סמנטי עם הגדרת שפה וכיווניות (<code>lang="he" dir="rtl"</code>), אזורי ציון דרך ברורים (<code>header</code>, <code>nav</code>, <code>main</code>, <code>section</code>, <code>footer</code>) והיררכיית כותרות תקנית.</li>
              <li><strong>ניווט מלא באמצעות מקלדת:</strong> ניתן להפעיל את כלל התפריטים, יחידות הלימוד, המחשבונים, המשחקים וחדר הבריחה באמצעות מקשי המקלדת (<code>Tab</code>, <code>Shift+Tab</code>, <code>Enter</code>, <code>Space</code>, <code>Esc</code>), וכן קיים קישור <strong>"דלג לתוכן הראשי"</strong> בראש הדף וקיצור <code>Alt+9</code> לתפריט הנגישות.</li>
              <li><strong>תאימות לקוראי מסך וטכנולוגיות מסייעות:</strong> תמיכה ב-NVDA, JAWS ו-VoiceOver באמצעות תכונות <code>ARIA</code>, אזור הכרזות דינמי (<code>aria-live</code>), תוויות משויכות לכל שדה טופס ותיאורי טקסט חלופי (<code>alt</code>) לכל האיורים הקליניים.</li>
              <li><strong>ראייה, ניגודיות וטיפוגרפיה:</strong> שמירה על יחס ניגודיות תקני (AA), אי-הסתמכות על צבע בלבד להעברת מידע (שילוב סימני ✓ / ✗ וטקסט), אפשרות להגדלת גופן עד 150% ללא שבירת פריסה (עיצוב רספונסיבי), מצבי ניגודיות גבוהה (כהה ובהירה), גווני אפור, גופן קריא והדגשת קישורים.</li>
              <li><strong>התאמות קוגניטיביות ותנועתיות:</strong> לשון ברורה ועקבית, אפשרות לעצירת אנימציות ומעברים (כולל כיבוד הגדרת <code>prefers-reduced-motion</code> של מערכת ההפעלה), הקראה קולית של העמוד, ותרגול משחקי ללא לחץ זמן לצד רמזים מובנים בחדר הבריחה.</li>
              <li><strong>הטמעות ורכיבי צד שלישי:</strong> טופס המשוב בלשונית "משוב" מוטמע מ-Google Forms; כדי להבטיח נגישות מיטבית בכל דפדפן וטכנולוגיה מסייעת, מופיע לצדו קישור ישיר לפתיחת הטופס בחלון נפרד.</li>
              <li><strong>שמירת העדפות:</strong> העדפות הנגישות שבחרתם נשמרות מקומית בדפדפן (<code>localStorage</code>) ומתעדכנות אוטומטית בכל ביקור חוזר.</li>
            </ul>

            <h4>פנייה ודיווח על תקלות נגישות</h4>
            <p>
              אנו ממשיכים לשפר את נגישות האתר באופן שוטף. אם נתקלתם בקושי בגלישה או בהצעה לשיפור הנגישות, ניתן לדווח דרך לשונית <strong>"משוב"</strong> באתר או לפנות לצוות הקורס ונפעל לתיקון מהיר.
            </p>
            <p class="a11y-updated"><strong>תאריך עדכון הצהרת הנגישות:</strong> דצמבר 2026</p>
          </div>
        </div>
      </aside>
    `;

    document.body.appendChild(wrapper);
    wireWidgetEvents();
    applyPrefs();
  }

  function setPanelOpen(open, tabName) {
    panelOpen = open;
    if (tabName) setActiveTab(tabName);
    const panel = document.getElementById('a11y-panel');
    const backdrop = document.getElementById('a11y-backdrop');
    const fab = document.getElementById('a11y-fab');
    const headerBtn = document.getElementById('header-a11y-btn');
    if (!panel || !backdrop || !fab) return;

    panel.hidden = !open;
    backdrop.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (headerBtn) headerBtn.setAttribute('aria-expanded', String(open));

    if (open) {
      document.getElementById('a11y-close-btn').focus();
    } else {
      fab.focus();
    }
  }

  function setActiveTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.a11y-tab').forEach(btn => {
      const isAct = btn.dataset.a11yTab === tabName;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    const toolsPane = document.getElementById('a11y-pane-tools');
    const stmtPane = document.getElementById('a11y-pane-statement');
    if (toolsPane) toolsPane.classList.toggle('active', tabName === 'tools');
    if (stmtPane) stmtPane.classList.toggle('active', tabName === 'statement');
  }

  function updatePanelControls() {
    const fr = document.getElementById('a11y-font-readout');
    if (fr) fr.textContent = `${prefs.fontScale}%`;

    const setBtn = (id, active) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('active', Boolean(active));
      el.setAttribute('aria-pressed', String(Boolean(active)));
    };

    setBtn('a11y-contrast-dark', prefs.contrast === 'dark');
    setBtn('a11y-contrast-light', prefs.contrast === 'light');
    setBtn('a11y-grayscale', prefs.grayscale);
    setBtn('a11y-highlight-links', prefs.highlightLinks);
    setBtn('a11y-readable-font', prefs.readableFont);
    setBtn('a11y-stop-motion', prefs.stopMotion);
    setBtn('a11y-big-cursor', prefs.bigCursor);
    setBtn('a11y-focus-ring', prefs.focusRing);
  }

  function wireWidgetEvents() {
    document.getElementById('a11y-fab').addEventListener('click', () => setPanelOpen(!panelOpen));
    const headerBtn = document.getElementById('header-a11y-btn');
    if (headerBtn) headerBtn.addEventListener('click', () => setPanelOpen(!panelOpen));
    document.getElementById('a11y-close-btn').addEventListener('click', () => setPanelOpen(false));
    document.getElementById('a11y-backdrop').addEventListener('click', () => setPanelOpen(false));

    document.querySelectorAll('.a11y-tab').forEach(btn => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.a11yTab));
    });

    document.getElementById('a11y-font-inc').addEventListener('click', () => {
      prefs.fontScale = Math.min(150, prefs.fontScale + 10);
      savePrefs(); applyPrefs(); announce(`גודל הגופן הוגדל ל-${prefs.fontScale} אחוז`);
    });
    document.getElementById('a11y-font-dec').addEventListener('click', () => {
      prefs.fontScale = Math.max(85, prefs.fontScale - 10);
      savePrefs(); applyPrefs(); announce(`גודל הגופן הוקטן ל-${prefs.fontScale} אחוז`);
    });
    document.getElementById('a11y-font-reset').addEventListener('click', () => {
      prefs.fontScale = 100;
      savePrefs(); applyPrefs(); announce('גודל הגופן אופס ל-100 אחוז');
    });

    document.getElementById('a11y-contrast-dark').addEventListener('click', () => {
      prefs.contrast = prefs.contrast === 'dark' ? 'normal' : 'dark';
      savePrefs(); applyPrefs(); announce(prefs.contrast === 'dark' ? 'ניגודיות גבוהה כהה הופעלה' : 'ניגודיות כהה בוטלה');
    });
    document.getElementById('a11y-contrast-light').addEventListener('click', () => {
      prefs.contrast = prefs.contrast === 'light' ? 'normal' : 'light';
      savePrefs(); applyPrefs(); announce(prefs.contrast === 'light' ? 'ניגודיות בהירה הופעלה' : 'ניגודיות בהירה בוטלה');
    });

    const toggleFlag = (id, key, label) => {
      document.getElementById(id).addEventListener('click', () => {
        prefs[key] = !prefs[key];
        savePrefs(); applyPrefs(); announce(`${label} ${prefs[key] ? 'הופעל' : 'בוטל'}`);
      });
    };

    toggleFlag('a11y-grayscale', 'grayscale', 'מצב גווני אפור');
    toggleFlag('a11y-highlight-links', 'highlightLinks', 'הדגשת קישורים וכפתורים');
    toggleFlag('a11y-readable-font', 'readableFont', 'גופן קריא ומרווח');
    toggleFlag('a11y-stop-motion', 'stopMotion', 'עצירת אנימציות');
    toggleFlag('a11y-big-cursor', 'bigCursor', 'סמן עכבר מוגדל');
    toggleFlag('a11y-focus-ring', 'focusRing', 'הדגשת מיקוד מקלדת');

    document.getElementById('a11y-read-btn').addEventListener('click', toggleSpeech);

    document.getElementById('a11y-reset-all').addEventListener('click', () => {
      stopSpeech();
      prefs = Object.assign({}, DEFAULT_PREFS);
      savePrefs();
      applyPrefs();
      announce('כל הגדרות הנגישות אופסו לברירת המחדל');
    });

    // Global keyboard shortcuts: Alt+9 toggles panel, Escape closes panel
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.key === '9') {
        e.preventDefault();
        setPanelOpen(!panelOpen);
      } else if (e.key === 'Escape' && panelOpen) {
        e.preventDefault();
        setPanelOpen(false);
      }
    });

    // Footer statement link hook
    document.querySelectorAll('[data-open-a11y-statement]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        setPanelOpen(true, 'statement');
      });
    });
  }

  window.openAccessibilityStatement = function () {
    setPanelOpen(true, 'statement');
  };

  document.addEventListener('DOMContentLoaded', mountWidget);
})();
