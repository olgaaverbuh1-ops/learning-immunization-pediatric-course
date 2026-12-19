/* ==========================================================================
   חדר בריחה קליני: משמרת החירום בטיפת חלב
   5 מנעולים קליניים המבוססים במלואם על תדריך החיסונים של משרד הבריאות
   ========================================================================== */

(function () {
  const ROOMS_META = [
    { num: 1, title: 'מנעול לוח השגרה 2026 ו-RSV', img: 'assets/images/rsv-seasons.jpg', tag: 'לוח ספטמבר 2026 + נספח 1' },
    { num: 2, title: 'כספת שרשרת הקור והיוצאים מן הכלל', img: 'assets/images/cold-chain-fridge.jpg', tag: 'כללי + עדכון ינואר 2025' },
    { num: 3, title: 'שעון התזמון והאימונוגלובולינים', img: 'assets/images/hero-clinic.jpg', tag: 'עיתוי 1–5 והשלמה' },
    { num: 4, title: 'מעבדת המצבים המיוחדים', img: 'assets/images/injection-sites.jpg', tag: 'מצבים מיוחדים 1–11' },
    { num: 5, title: 'דלת החירום: קוד אנפילקסיס!', img: 'assets/images/anaphylaxis-kit.svg', tag: 'אנפילקסיס + נספח 1–2' }
  ];

  const ROOM2_VAX = [
    { id: 'hbv', label: 'HBV (דלקת כבד B)', mustRepeat: true },
    { id: 'dtap', label: 'DTaP (מחומשת)', mustRepeat: false },
    { id: 'hpv', label: 'HPV (פפילומה)', mustRepeat: true },
    { id: 'hav', label: 'HAV (דלקת כבד A)', mustRepeat: false },
    { id: 'rabies', label: 'כלבת (Rabies)', mustRepeat: true },
    { id: 'flu_inact', label: 'שפעת מומת (בזריקה)', mustRepeat: true },
    { id: 'bexsero', label: 'מנינגוקוקוס B (Bexsero)', mustRepeat: true }
  ];

  const ROOM4_SWITCHES = [
    { id: 's1', text: 'פעוט בן 12 חודשים עם אלרגיה אנפילקטית לחלבון ביצה — מועמד לחיסון MMR.', expected: 'allow', why: 'אין מניעה למתן MMR/MMRV באלרגיה לביצה.' },
    { id: 's2', text: 'פג שנולד 1,500 ג׳, כיום בן 6 שבועות כרונולוגי, יציב ומשקלו 2,200 ג׳ — מועמד למחומשת ו-PCV20.', expected: 'allow', why: 'פגים יציבים מתחסנים לפי הגיל הכרונולוגי ובמינון הרגיל.' },
    { id: 's3', text: 'ילד (22 ק״ג) שסיים היום 3 שבועות של פרדניזון 30 מ״ג/יום — מועמד לחיסון MMRV.', expected: 'block', why: 'מינון מדכא חיסון (≥20 מ״ג/יום ל-≥שבועיים) מחייב המתנה של חודש לחיסון חי-מוחלש.' },
    { id: 's4', text: 'ילד בן 7 עם זיהום HIV וספירת CD4 של 12% — מועמד לחיסון אבעבועות רוח (Varicella).', expected: 'block', why: 'CD4 <15% מוגדר כדיכוי חיסוני חמור — אסור לתת חיסונים חיים-מוחלשים.' },
    { id: 's5', text: 'פעוטה בת שנה שאמה המלווה אותה בהריון בשבוע 16 — מועמדת ל-MMR ו-Varicella.', expected: 'allow', why: 'הימצאות אישה הרה בסביבה הקרובה אינה מהווה הוריית נגד.' },
    { id: 's6', text: 'ילד בן 5, 8 חודשים לאחר השתלת מח עצם (BMT) — מועמד לחיסון MMR.', expected: 'block', why: 'לאחר השתלת מח עצם שוקלים MMR רק מ-24 חודשים ללא דיכוי חיסוני וללא GVHD ממושכת.' }
  ];

  let state = createInitialState();
  let timerId = null;

  function createInitialState() {
    return {
      started: false,
      escaped: false,
      currentRoom: 0, // 0..4
      unlockedRooms: [false, false, false, false, false],
      secondsLeft: 15 * 60,
      elapsedSeconds: 0,
      mistakes: 0,
      hintsUsed: 0,
      hintOpen: false,
      feedback: null, // { ok, title, text }
      studentName: '',
      // Room 1 inputs
      r1Digits: ['', '', '', ''],
      // Room 2 inputs
      r2Temp: '',
      r2Dist: '',
      r2Obs: '',
      r2Selected: new Set(),
      // Room 3 inputs
      r3Digits: ['', '', '', ''],
      // Room 4 inputs
      r4Answers: {}, // { s1: 'allow' | 'block' }
      // Room 5 inputs
      r5Route: '',
      r5Dose: '',
      r5Repeat: '',
      r5Evac: ''
    };
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (!state.started || state.escaped) {
        stopTimer();
        return;
      }
      state.elapsedSeconds += 1;
      if (state.secondsLeft > 0) state.secondsLeft -= 1;
      const tEl = document.getElementById('escape-timer-readout');
      if (tEl) {
        tEl.textContent = formatTime(state.secondsLeft);
        if (state.secondsLeft <= 120) tEl.classList.add('urgent');
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function recordOutcome(ok, pts) {
    if (typeof window.onEscapeRoomScore === 'function') {
      window.onEscapeRoomScore(ok, pts);
    }
  }

  function awardEscapeBadge() {
    if (typeof window.onEscapeRoomComplete === 'function') {
      window.onEscapeRoomComplete();
    }
  }

  function renderEscapeRoom() {
    const root = document.getElementById('escape-room-root');
    if (!root) return;

    if (!state.started) {
      root.innerHTML = buildIntroScreen();
      document.getElementById('escape-start-btn').addEventListener('click', () => {
        state = createInitialState();
        state.started = true;
        startTimer();
        renderEscapeRoom();
      });
      return;
    }

    if (state.escaped) {
      stopTimer();
      root.innerHTML = buildVictoryScreen();
      const nameInp = document.getElementById('cert-student-name');
      const nameOut = document.getElementById('cert-name-preview');
      if (nameInp && nameOut) {
        nameInp.addEventListener('input', () => {
          state.studentName = nameInp.value;
          nameOut.textContent = state.studentName.trim() || 'סטודנט/ית לסיעוד';
        });
      }
      document.getElementById('escape-print-cert').addEventListener('click', () => window.print());
      document.getElementById('escape-play-again').addEventListener('click', () => {
        state = createInitialState();
        state.started = true;
        startTimer();
        renderEscapeRoom();
      });
      return;
    }

    const room = ROOMS_META[state.currentRoom];
    root.innerHTML = `
      <div class="escape-hud-bar">
        <div class="escape-hud-group">
          <div class="escape-timer-box">
            <span>זמן נותר למשמרת</span>
            <strong id="escape-timer-readout" class="${state.secondsLeft <= 120 ? 'urgent' : ''}">${formatTime(state.secondsLeft)}</strong>
          </div>
          <div class="escape-stat-pill"><span>מנעולים פתוחים:</span> <strong>${state.unlockedRooms.filter(Boolean).length} / 5</strong></div>
          <div class="escape-stat-pill"><span>טעויות:</span> <strong>${state.mistakes}</strong></div>
          <div class="escape-stat-pill"><span>רמזים:</span> <strong>${state.hintsUsed}</strong></div>
        </div>
        <button id="escape-reset-btn" class="btn btn-secondary btn-sm">התחל מחדש</button>
      </div>

      <div class="escape-locks-track" aria-label="התקדמות מנעולי חדר הבריחה">
        ${ROOMS_META.map((r, i) => {
          const isUnlocked = state.unlockedRooms[i];
          const isCurrent = i === state.currentRoom;
          const canJump = isUnlocked || i === state.unlockedRooms.filter(Boolean).length;
          return `
            <button type="button" class="lock-node ${isUnlocked ? 'unlocked' : ''} ${isCurrent ? 'current' : ''}" data-room-jump="${i}" ${canJump ? '' : 'disabled'}>
              <span class="lock-icon">${isUnlocked ? '🔓' : isCurrent ? '🔑' : '🔒'}</span>
              <span class="lock-label">חדר ${r.num}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="escape-room-stage">
        <div class="game-visual-banner contain" style="margin-bottom:20px;">
          <img src="${room.img}" alt="${room.title}" />
          <div>
            <span class="badge badge-teal" style="margin-bottom:6px;">חדר ${room.num} מתוך 5 • ${room.tag}</span>
            <h3 style="font-size:1.25rem; margin-bottom:4px;">${room.title}</h3>
            <p style="font-size:0.88rem; color:var(--text-secondary);">פצחו את האתגר הקליני המדויק לפי תדריך משרד הבריאות כדי לפתוח את מנעול ${room.num} ולהתקדם אל היציאה.</p>
          </div>
        </div>

        <div id="escape-puzzle-body">${buildRoomBody(state.currentRoom)}</div>

        <div class="escape-actions-row">
          ${!state.unlockedRooms[state.currentRoom] ? `
            <button id="escape-check-btn" class="btn btn-primary">בדוק קוד ופתח מנעול ${room.num}</button>
            <button id="escape-hint-btn" class="btn btn-secondary btn-sm">${state.hintOpen ? 'הסתר רמז' : '💡 רמז מהאחות האחראית'}</button>
          ` : `
            <button id="escape-next-room-btn" class="btn btn-warm">
              ${state.currentRoom < 4 ? `המשך אל חדר ${state.currentRoom + 2} ←` : 'פתח את דלת היציאה וקבל תעודה ←'}
            </button>
          `}
        </div>

        ${state.hintOpen ? `<div class="callout callout-warn" style="margin-top:14px;"><strong>רמז מהאחות האחראית:</strong> ${getRoomHint(state.currentRoom)}</div>` : ''}

        ${state.feedback ? `
          <div class="feedback-banner ${state.feedback.ok ? 'ok' : 'bad'}">
            <h4>${state.feedback.title}</h4>
            <p>${state.feedback.text}</p>
          </div>
        ` : ''}
      </div>
    `;

    wireEscapeEvents(root);
  }

  function buildIntroScreen() {
    return `
      <div class="escape-intro-card">
        <div class="escape-intro-grid">
          <div>
            <span class="badge badge-danger" style="margin-bottom:10px;">חדר בריחה קליני • 5 מנעולים • 15 דקות</span>
            <h2 style="font-size:1.75rem; margin-bottom:10px;">בריחה ממרפאת טיפת חלב — משמרת החירום</h2>
            <p style="color:var(--text-secondary); margin-bottom:14px; font-size:0.98rem;">
              השעה 19:45 בערב במרפאת טיפת חלב. תקלת מערכת הפעילה נעילה אלקטרונית אוטומטית — והדרך היחידה לפתוח את הדלת היא לפתור <strong>5 תחנות קליניות</strong> ברצף על פי תדריך החיסונים של משרד הבריאות!
            </p>
            <ul class="clean-list" style="margin-bottom:20px;">
              <li><strong>חדר 1:</strong> קוד 4 ספרות מלוח חיסוני השגרה 2026 ונספח RSV.</li>
              <li><strong>חדר 2:</strong> כספת שרשרת הקור + 5 היוצאים מן הכלל של SC במקום IM (כולל Bexsero).</li>
              <li><strong>חדר 3:</strong> קוד התזמון — תקופת החסד, מרווחי 4 שבועות, Palivizumab ו-Packed RBCs.</li>
              <li><strong>חדר 4:</strong> פאנל מתגים ל-6 מקרי מצבים מיוחדים (ביצה, פגים, סטרואידים, HIV, הריון, BMT).</li>
              <li><strong>חדר 5:</strong> פיצוח קוד חירום אנפילקסיס + חישוב מינון אדרנלין ופתיחת הדלת!</li>
            </ul>
            <button id="escape-start-btn" class="btn btn-warm" style="padding:13px 26px; font-size:1rem;">התחל משמרת — הפעל טיימר (15:00) 🔑</button>
          </div>
          <div class="hero-image-frame" style="aspect-ratio:4/3;">
            <img src="assets/images/hero-clinic.jpg" alt="מרפאת טיפת חלב — חדר בריחה קליני" />
          </div>
        </div>
      </div>
    `;
  }

  function buildRoomBody(roomIdx) {
    const locked = state.unlockedRooms[roomIdx];
    if (roomIdx === 0) {
      return `
        <p style="margin-bottom:14px;">על לוח המודעות במרפאה מופיעים 4 רמזים מ<strong>לוח חיסוני השגרה (ספטמבר 2026)</strong>. הזינו את 4 הספרות המדויקות מימין לשמאל כדי לפתוח את מנעול החדר הראשון:</p>
        <div class="clue-cards-grid">
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 1</span>
            <p>החל מ-3.4.22, באיזה גיל ב<strong>שבועות</strong> ניתנים חיסוני גיל חודשיים?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r1="0" value="${state.r1Digits[0]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 2</span>
            <p>באיזה גיל ב<strong>שנים</strong> (כיתה א׳) מקבלים ילידי <strong>1.1.2025 ואילך</strong> את מנת HAV השנייה?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r1="1" value="${state.r1Digits[1]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 3</span>
            <p>כמה <strong>מנות</strong> כולל חיסון HPV לתלמידי כיתה ז׳–ח׳ (הערה 4 בלוח 2026)?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r1="2" value="${state.r1Digits[2]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 4</span>
            <p>באיזה <strong>מספר חודש</strong> מסתיימת עונת מתן חיסון ה-RSV בטיפת חלב (31 ב___ — ינואר=1, פברואר=2, מרץ=3...)?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r1="3" value="${state.r1Digits[3]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
        </div>
      `;
    }

    if (roomIdx === 1) {
      return `
        <p style="margin-bottom:12px;"><strong>חלק א׳ — כיול כספת המקרר ונהלי ההזרקה:</strong> כוונו את 3 הפרמטרים המחייבים לפי פרק "הוראות כלליות":</p>
        <div class="form-grid" style="margin-bottom:18px;">
          <div class="field-group">
            <label>טווח הטמפרטורה התקני במקרר החיסונים</label>
            <select id="r2-temp" ${locked ? 'disabled' : ''}>
              <option value="">-- בחרו --</option>
              <option value="0-4" ${state.r2Temp === '0-4' ? 'selected' : ''}>0°C עד 4°C</option>
              <option value="2-8" ${state.r2Temp === '2-8' ? 'selected' : ''}>2°C עד 8°C (לא בדלת ולא בדופן האחורית)</option>
              <option value="5-12" ${state.r2Temp === '5-12' ? 'selected' : ''}>5°C עד 12°C</option>
            </select>
          </div>
          <div class="field-group">
            <label>מרחק מינימלי בין 2 זריקות באותה גפה</label>
            <select id="r2-dist" ${locked ? 'disabled' : ''}>
              <option value="">-- בחרו --</option>
              <option value="1" ${state.r2Dist === '1' ? 'selected' : ''}>1 ס״מ</option>
              <option value="2.5" ${state.r2Dist === '2.5' ? 'selected' : ''}>2.5 ס״מ לפחות (עדיפות לירך בילדים)</option>
              <option value="5" ${state.r2Dist === '5' ? 'selected' : ''}>5 ס״מ (חובה לכל החיסונים)</option>
            </select>
          </div>
          <div class="field-group">
            <label>משך ההשגחה השגרתי לאחר חיסון</label>
            <select id="r2-obs" ${locked ? 'disabled' : ''}>
              <option value="">-- בחרו --</option>
              <option value="5" ${state.r2Obs === '5' ? 'selected' : ''}>5 דקות</option>
              <option value="15" ${state.r2Obs === '15' ? 'selected' : ''}>15 דקות (30 דק׳ ברגישות מיידית לא-אנפילקטית)</option>
              <option value="60" ${state.r2Obs === '60' ? 'selected' : ''}>60 דקות</option>
            </select>
          </div>
        </div>

        <p style="margin-bottom:8px;"><strong>חלק ב׳ — סינון טעויות מתן (סעיף 7.5.3 + עדכון ינואר 2025):</strong> סמנו <strong>בדיוק את 5 החיסונים</strong> שבהם הזרקה תת-עורית (SC) במקום IM <u>אינה נחשבת וחובה לחזור על המנה</u>:</p>
        <div class="vax-toggle-grid">
          ${ROOM2_VAX.map(v => {
            const isSel = state.r2Selected.has(v.id);
            let cls = 'vax-toggle';
            if (locked) {
              if (v.mustRepeat) cls += ' correct-hit';
            } else if (isSel) {
              cls += ' selected';
            }
            return `<button type="button" class="${cls}" data-r2-vax="${v.id}" ${locked ? 'disabled' : ''}>${v.label}</button>`;
          }).join('')}
        </div>
      `;
    }

    if (roomIdx === 2) {
      return `
        <p style="margin-bottom:14px;">מחשב המרפאה ננעל ודורש קוד בן 4 ספרות המופק מ<strong>כללי העיתוי והאימונוגלובולינים (עיתוי 1–5)</strong>:</p>
        <div class="clue-cards-grid">
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 1</span>
            <p>כמה <strong>ימים</strong> נמשכת "תקופת החסד" (Grace Period) שבה מנה שניתנה מוקדם נחשבת כתקפה?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r3="0" value="${state.r3Digits[0]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 2</span>
            <p>כמה <strong>שבועות</strong> לפחות יש להמתין בין MMR ל-Varicella אם לא ניתנו באותו יום?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r3="1" value="${state.r3Digits[1]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 3</span>
            <p>כמה <strong>חודשים</strong> יש להמתין ממתן <strong>Palivizumab</strong> (נוגדן מונוקלונלי ל-RSV) עד למתן MMR?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r3="2" value="${state.r3Digits[2]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
          <div class="clue-card">
            <span class="badge badge-teal">ספרה 4</span>
            <p>כמה <strong>חודשים</strong> יש להמתין מעירוי <strong>Packed RBCs</strong> (כדוריות אדומות דחוסות) עד למתן MMR?</p>
            <input type="text" inputmode="numeric" maxlength="1" class="digit-box" data-r3="3" value="${state.r3Digits[3]}" placeholder="?" ${locked ? 'disabled' : ''} />
          </div>
        </div>
      `;
    }

    if (roomIdx === 3) {
      return `
        <p style="margin-bottom:14px;">לפניכם 6 מתגי בטיחות מ<strong>פרק מצבים מיוחדים</strong>. סווגו כל מטופל באופן מדויק (<strong>מחסנים היום ✓</strong> או <strong>דוחים / אסור ✗</strong>) כדי לשחרר את מנעול המעבדה:</p>
        <div class="switch-board">
          ${ROOM4_SWITCHES.map((sw, idx) => {
            const val = state.r4Answers[sw.id];
            return `
              <div class="switch-row">
                <div class="switch-text">
                  <strong>${idx + 1}.</strong> ${sw.text}
                  ${locked ? `<div style="font-size:0.82rem; color:var(--status-safe); margin-top:4px;">✓ ${sw.why}</div>` : ''}
                </div>
                <div class="switch-btns">
                  <button type="button" class="sw-btn allow ${val === 'allow' ? 'active' : ''}" data-r4-id="${sw.id}" data-r4-val="allow" ${locked ? 'disabled' : ''}>מחסנים היום ✓</button>
                  <button type="button" class="sw-btn block ${val === 'block' ? 'active' : ''}" data-r4-id="${sw.id}" data-r4-val="block" ${locked ? 'disabled' : ''}>דוחים / אסור ✗</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    // Room 5 — Anaphylaxis Final Lock
    return `
      <div class="callout callout-danger" style="margin-top:0;">
        <strong>התרעת קוד אנפילקסיס!</strong>
        תלמיד בן 9 במשקל <strong>30 ק״ג</strong> קיבל חיסון לפני 7 דקות וכעת מפתח אורטיקריה מפושטת, סטרידור, צפצופים, דופק 146 חלש ול״ד 75/45. קבעו את 4 פרמטרי החירום המדויקים לפי <strong>נספח 1</strong> כדי לייצב את המטופל ולפתוח את דלת היציאה!
      </div>
      <div class="form-grid">
        <div class="field-group">
          <label>1. תרופת הבחירה ודרך המתן המיידית</label>
          <select id="r5-route" ${locked ? 'disabled' : ''}>
            <option value="">-- בחרו --</option>
            <option value="im" ${state.r5Route === 'im' ? 'selected' : ''}>אדרנלין 1:1000 בהזרקה IM בקדמת הירך</option>
            <option value="sc" ${state.r5Route === 'sc' ? 'selected' : ''}>אדרנלין 1:1000 בהזרקה SC בזרוע</option>
            <option value="iv" ${state.r5Route === 'iv' ? 'selected' : ''}>אדרנלין IV בולוס מהיר</option>
            <option value="po" ${state.r5Route === 'po' ? 'selected' : ''}>אנטיהיסטמין פומי והשגחה</option>
          </select>
        </div>
        <div class="field-group">
          <label>2. מינון מדויק (במ״ל) למשקל 30 ק״ג (0.01 מ״ל/ק״ג)</label>
          <select id="r5-dose" ${locked ? 'disabled' : ''}>
            <option value="">-- בחרו --</option>
            <option value="0.15" ${state.r5Dose === '0.15' ? 'selected' : ''}>0.15 מ״ל</option>
            <option value="0.3" ${state.r5Dose === '0.3' ? 'selected' : ''}>0.3 מ״ל (0.30 מ״ל)</option>
            <option value="0.5" ${state.r5Dose === '0.5' ? 'selected' : ''}>0.5 מ״ל</option>
            <option value="1.0" ${state.r5Dose === '1.0' ? 'selected' : ''}>1.0 מ״ל</option>
          </select>
        </div>
        <div class="field-group">
          <label>3. מתי ניתן לתת מנה נוספת בהיעדר שיפור (בהוראת רופא/מד״א)?</label>
          <select id="r5-repeat" ${locked ? 'disabled' : ''}>
            <option value="">-- בחרו --</option>
            <option value="5-15" ${state.r5Repeat === '5-15' ? 'selected' : ''}>לאחר 5–15 דקות (מנה זהה)</option>
            <option value="30-60" ${state.r5Repeat === '30-60' ? 'selected' : ''}>לאחר 30–60 דקות</option>
            <option value="never" ${state.r5Repeat === 'never' ? 'selected' : ''}>אין לתת מנה שנייה במרפאה</option>
          </select>
        </div>
        <div class="field-group">
          <label>4. המטופל השתפר והתייצב — מהי ההחלטה המחייבת?</label>
          <select id="r5-evac" ${locked ? 'disabled' : ''}>
            <option value="">-- בחרו --</option>
            <option value="home" ${state.r5Evac === 'home' ? 'selected' : ''}>שחרור הביתה לאחר 15 דקות השגחה</option>
            <option value="evac" ${state.r5Evac === 'evac' ? 'selected' : ''}>פינוי חובה לביה״ח בשכיבה עם נספח 2 + דיווח AEFI (תגובה בי-פאזית)</option>
            <option value="walk" ${state.r5Evac === 'walk' ? 'selected' : ''}>שליחת ההורים ברכב פרטי למוקד</option>
          </select>
        </div>
      </div>
    `;
  }

  function getRoomHint(roomIdx) {
    if (roomIdx === 0) return 'בדקו ביחידה 1 (לוח ספטמבר 2026): הערה 1 (גיל 6 שבועות), הערה 2 בצהוב (HAV2 בכיתה א׳), הערה 4 (HPV ב-2 מנות) ונספח 1 (עונת RSV מספטמבר עד 31 במרץ = חודש 3).';
    if (roomIdx === 1) return 'בדקו ביחידה 2: מקרר 2°C–8°C, מרחק 2.5 ס״מ, השגחה 15 דקות. ב-5 היוצאים מן הכלל של SC במקום IM נמצאים HBV, HPV, כלבת, שפעת מומת והעדכון מינואר 2025 — Bexsero!';
    if (roomIdx === 2) return 'בדקו ביחידה 3: תקופת החסד היא 4 ימים; רווח בין MMR ל-Var הוא 4 שבועות; Palivizumab מונוקלונלי ל-RSV דורש 0 חודשים; Packed RBCs דורש 5 חודשים.';
    if (roomIdx === 3) return 'בדקו ביחידה 5: מותר לחסן באלרגיה לביצה (MMR), בפגים יציבים לפי גיל כרונולוגי, וכשיש אישה הרה בבית. אסור/לדחות חי-מוחלש בסטרואידים במינון מדכא חיסון, ב-HIV עם CD4 <15%, ובמושתל מח עצם לפני 24 חודשים.';
    return 'בדקו ביחידה 6 (נספח 1): אדרנלין 1:1000 אך ורק IM לירך, 0.01 מ״ל/ק״ג (30×0.01 = 0.3 מ״ל), חזרה תוך 5–15 דקות, ופינוי חובה בשכיבה עם נספח 2 בגלל סכנת תגובה בי-פאזית.';
  }

  function checkCurrentRoom() {
    const idx = state.currentRoom;
    let ok = false;
    let failMsg = 'חלק מהנתונים אינם מדויקים — בדקו שוב או היעזרו ברמז מהאחות האחראית.';

    if (idx === 0) {
      const code = state.r1Digits.map(d => d.trim()).join('');
      if (code === '6623') {
        ok = true;
      } else {
        failMsg = `הקוד שהוזן (${code || 'ריק'}) שגוי. ודאו שכל 4 הספרות תואמות להערות 1, 2, 4 ולנספח RSV בלוח ספטמבר 2026.`;
      }
    } else if (idx === 1) {
      const dialsOk = state.r2Temp === '2-8' && state.r2Dist === '2.5' && state.r2Obs === '15';
      const expectedIds = ROOM2_VAX.filter(v => v.mustRepeat).map(v => v.id);
      const vaxOk = state.r2Selected.size === expectedIds.length && expectedIds.every(id => state.r2Selected.has(id));
      if (dialsOk && vaxOk) {
        ok = true;
      } else if (!dialsOk) {
        failMsg = 'אחד משלושת מדדי המקרר/הזרקה בחלק א׳ אינו תקין. בדקו טמפרטורה, מרחק והשגחה.';
      } else {
        failMsg = `בחלק ב׳ סומנו ${state.r2Selected.size} תרכיבים אך ההרכב אינו מדויק — זכרו את 4 היוצאים מן הכלל + Bexsero (עדכון ינואר 2025)!`;
      }
    } else if (idx === 2) {
      const code = state.r3Digits.map(d => d.trim()).join('');
      if (code === '4405') {
        ok = true;
      } else {
        failMsg = `הקוד (${code || 'ריק'}) שגוי. שימו לב למלכודת של Palivizumab (נוגדן מונוקלונלי ל-RSV) ולטבלת מוצרי הדם (עיתוי 5).`;
      }
    } else if (idx === 3) {
      const answeredCount = Object.keys(state.r4Answers).length;
      if (answeredCount < ROOM4_SWITCHES.length) {
        failMsg = `יש להסיט את כל 6 המתגים (כרגע סומנו ${answeredCount} מתוך 6).`;
      } else {
        const wrongCount = ROOM4_SWITCHES.filter(sw => state.r4Answers[sw.id] !== sw.expected).length;
        if (wrongCount === 0) ok = true;
        else failMsg = `יש ${wrongCount} מתגים במצב שגוי. עברו שוב על כללי אלרגיה לביצה, פגים, סטרואידים, HIV, הריון והשתלת מח עצם.`;
      }
    } else if (idx === 4) {
      if (state.r5Route === 'im' && state.r5Dose === '0.3' && state.r5Repeat === '5-15' && state.r5Evac === 'evac') {
        ok = true;
      } else {
        failMsg = 'פרוטוקול החירום עדיין לא מדויק! בדקו את דרך ההזרקה (לעולם לא SC), המינון ל-30 ק״ג (0.01 מ״ל/ק״ג), תזמון מנה חוזרת וכלל הפינוי.';
      }
    }

    if (ok) {
      state.unlockedRooms[idx] = true;
      state.hintOpen = false;
      recordOutcome(true, 25);
      state.feedback = {
        ok: true,
        title: `מנעול ${idx + 1} נפתח בהצלחה! 🔓 (+25 נק׳)`,
        text: idx < 4
          ? 'החלטה סיעודית מדויקת! המשיכו אל החדר הבא לפני שנגמר הזמן.'
          : 'כל 5 המנעולים נפתחו והמטופל פונה בבטחה! לחצו על הכפתור לפתיחת הדלת וקבלת תעודת הסיום.'
      };
    } else {
      state.mistakes += 1;
      recordOutcome(false, 0);
      state.feedback = {
        ok: false,
        title: 'המנעול נשאר נעול 🔒',
        text: failMsg
      };
    }
    renderEscapeRoom();
  }

  function buildVictoryScreen() {
    const medal = state.mistakes === 0 && state.hintsUsed === 0
      ? 'מדליית זהב — שלמות קלינית!'
      : state.mistakes <= 2
      ? 'מדליית כסף — תפקוד מרשים!'
      : 'מדליית ארד — המשימה הושלמה!';
    const todayStr = new Date().toLocaleDateString('he-IL');

    return `
      <div class="escape-victory-card">
        <div style="text-align:center; margin-bottom:22px;">
          <span class="badge badge-safe" style="font-size:0.9rem; padding:6px 14px; margin-bottom:10px;">🔓 כל 5 המנעולים נפתחו — ברחתם בהצלחה ממרפאת טיפת חלב!</span>
          <h2 style="font-size:1.8rem; margin-bottom:8px;">כל הכבוד! השלמתם את חדר הבריחה הקליני</h2>
          <p style="color:var(--text-secondary);">הוכחתם שליטה מלאה בלוח 2026, שרשרת הקור, עדכון Bexsero, מרווחים, מצבים מיוחדים וניהול אנפילקסיס (+100 נק׳ בונוס).</p>
        </div>

        <div class="certificate-box">
          <div class="cert-eyebrow">קורס סיעוד הילד • אתר לומדים חיסונים בסיעוד</div>
          <h3 class="cert-title">תעודת הצלחה — חדר הבריחה הקליני בחיסונים</h3>
          <p style="color:var(--text-secondary); margin-bottom:6px;">מוענקת בזאת ל:</p>
          <div id="cert-name-preview" class="cert-name">${state.studentName.trim() || 'סטודנט/ית לסיעוד'}</div>
          <div class="cert-medal">${medal}</div>
          <div class="cert-stats-row">
            <div><span>זמן ביצוע</span><strong>${formatTime(state.elapsedSeconds)}</strong></div>
            <div><span>טעויות</span><strong>${state.mistakes}</strong></div>
            <div><span>רמזים</span><strong>${state.hintsUsed}</strong></div>
            <div><span>תאריך</span><strong>${todayStr}</strong></div>
          </div>
        </div>

        <div class="cert-controls">
          <div class="field-group" style="flex:1; min-width:220px;">
            <label for="cert-student-name">הזינו את שמכם המלא להופעה על התעודה:</label>
            <input id="cert-student-name" type="text" value="${state.studentName}" placeholder="לדוגמה: נועה כהן" />
          </div>
          <button id="escape-print-cert" class="btn btn-primary">הדפסה / שמירה כ-PDF</button>
          <button id="escape-play-again" class="btn btn-secondary">שחק חדר בריחה מחדש</button>
        </div>
      </div>
    `;
  }

  function wireEscapeEvents(root) {
    const resetBtn = document.getElementById('escape-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = createInitialState();
        state.started = true;
        startTimer();
        renderEscapeRoom();
      });
    }

    root.querySelectorAll('[data-room-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.roomJump);
        state.currentRoom = target;
        state.hintOpen = false;
        state.feedback = null;
        renderEscapeRoom();
      });
    });

    // Room 1 digit inputs
    root.querySelectorAll('[data-r1]').forEach(inp => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.r1);
        state.r1Digits[i] = inp.value.replace(/[^0-9]/g, '').slice(0, 1);
        inp.value = state.r1Digits[i];
        if (state.r1Digits[i] && i < 3) {
          const next = root.querySelector(`[data-r1="${i + 1}"]`);
          if (next) next.focus();
        }
      });
    });

    // Room 2 inputs
    const r2t = document.getElementById('r2-temp');
    const r2d = document.getElementById('r2-dist');
    const r2o = document.getElementById('r2-obs');
    if (r2t) r2t.addEventListener('change', () => { state.r2Temp = r2t.value; });
    if (r2d) r2d.addEventListener('change', () => { state.r2Dist = r2d.value; });
    if (r2o) r2o.addEventListener('change', () => { state.r2Obs = r2o.value; });
    root.querySelectorAll('[data-r2-vax]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.r2Vax;
        if (state.r2Selected.has(id)) state.r2Selected.delete(id);
        else state.r2Selected.add(id);
        renderEscapeRoom();
      });
    });

    // Room 3 digit inputs
    root.querySelectorAll('[data-r3]').forEach(inp => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.r3);
        state.r3Digits[i] = inp.value.replace(/[^0-9]/g, '').slice(0, 1);
        inp.value = state.r3Digits[i];
        if (state.r3Digits[i] && i < 3) {
          const next = root.querySelector(`[data-r3="${i + 1}"]`);
          if (next) next.focus();
        }
      });
    });

    // Room 4 switches
    root.querySelectorAll('[data-r4-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.r4Answers[btn.dataset.r4Id] = btn.dataset.r4Val;
        renderEscapeRoom();
      });
    });

    // Room 5 selects
    const r5r = document.getElementById('r5-route');
    const r5d = document.getElementById('r5-dose');
    const r5p = document.getElementById('r5-repeat');
    const r5e = document.getElementById('r5-evac');
    if (r5r) r5r.addEventListener('change', () => { state.r5Route = r5r.value; });
    if (r5d) r5d.addEventListener('change', () => { state.r5Dose = r5d.value; });
    if (r5p) r5p.addEventListener('change', () => { state.r5Repeat = r5p.value; });
    if (r5e) r5e.addEventListener('change', () => { state.r5Evac = r5e.value; });

    const checkBtn = document.getElementById('escape-check-btn');
    if (checkBtn) checkBtn.addEventListener('click', checkCurrentRoom);

    const hintBtn = document.getElementById('escape-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        if (!state.hintOpen) state.hintsUsed += 1;
        state.hintOpen = !state.hintOpen;
        renderEscapeRoom();
      });
    }

    const nextBtn = document.getElementById('escape-next-room-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.currentRoom < 4) {
          state.currentRoom += 1;
          state.hintOpen = false;
          state.feedback = null;
          renderEscapeRoom();
        } else {
          state.escaped = true;
          awardEscapeBadge();
          renderEscapeRoom();
        }
      });
    }
  }

  window.renderEscapeRoom = renderEscapeRoom;
})();
