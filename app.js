/**
 * Redes de Datos - Simulador de Examen
 * Lógica principal con:
 * - Fondo interactivo Canvas de Topología de Redes (Nodos y enlaces dinámicos)
 * - Efectos de confeti para celebraciones y aprobaciones
 * - Feedback sonoro sintetizado con Web Audio API (100% offline, sin dependencias)
 * - Transiciones tipo "Slide" horizontales entre preguntas
 * - Persistencia en localStorage (errores, favoritas ⭐, mejores notas)
 * - Modo Simulacro Integrador (40 preguntas mixtas, 45 min, nota sobre 10, desglose por unidad)
 * - Selector de longitud (15, 30, completa)
 * - Buscador rápido en tiempo real
 * - Atajos de teclado (1-4, A-D, Enter, Flechas, S, U, Z, F, Espacio)
 * - Modo Flashcards 3D (Repetición Espaciada / Leitner)
 * - Modo Supervivencia (Sudden Death) con barra de tiempo y rachas
 * - Modo Zen / Sin distracciones
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // CONFIGURACIÓN DE TEMAS Y ARCHIVOS JSON
  // Bancos organizados por parcial para práctica, búsqueda y simulacros.
  // ==========================================
  const TOPICS = {
    'arquitectura': {
      id: 'arquitectura',
      title: 'Arquitectura de Redes',
      file: 'redes_de_datos_arquitectura_de_redes_editado.json',
      expectedCount: 50,
      summary: 'Modelos OSI / TCP/IP',
      parcial: 1
    },
    'acceso-medio': {
      id: 'acceso-medio',
      title: 'Capa de acceso al medio',
      file: 'redes_de_datos_capa_de_acceso_al_medio_editado.json',
      expectedCount: 47,
      summary: 'CSMA/CD, Ethernet, MAC',
      parcial: 1
    },
    'ipv4': {
      id: 'ipv4',
      title: 'IPv4',
      file: 'redes_de_datos_ipv4_editado.json',
      expectedCount: 39,
      summary: 'Subnetting, VLSM, Clases',
      parcial: 1
    },
    'unidad1': {
      id: 'unidad1',
      title: 'Unidad 1',
      file: 'redes_de_datos_unidad_1_editado.json',
      expectedCount: 40,
      summary: 'Conceptos y Fundamentos',
      parcial: 1
    },
    'unidad2': {
      id: 'unidad2',
      title: 'Unidad 2',
      file: 'redes_de_datos_unidad_2_editado.json',
      expectedCount: 135,
      summary: 'Capa Enlace y Conmutación',
      parcial: 1
    },
    'unidad3': {
      id: 'unidad3',
      title: 'Unidad 3',
      file: 'redes_de_datos_unidad_3_editado.json',
      expectedCount: 60,
      summary: 'Capa de Red y Ruteo',
      parcial: 1
    },
    'p2-unidad3': {
      id: 'p2-unidad3',
      title: 'Unidad 3 · Parcial 2',
      file: 'redes_de_datos_unidad_3_p2.json',
      expectedCount: 49,
      summary: 'Encaminamiento y MPLS',
      parcial: 2
    },
    'p2-unidad4': {
      id: 'p2-unidad4',
      title: 'Unidad 4 · Parcial 2',
      file: 'redes_de_datos_unidad_4_p2.json',
      expectedCount: 58,
      summary: 'IPv4, IPv6 y DHCP',
      parcial: 2
    },
    'p3-aplicacion': {
      id: 'p3-aplicacion',
      title: 'Capa de Aplicación',
      file: 'redes_de_datos_capa_aplicacion_editado.json',
      expectedCount: 31,
      summary: 'DNS, FTP, HTTP y SNMP',
      parcial: 3
    },
    'p3-integradoras': {
      id: 'p3-integradoras',
      title: 'Integradoras',
      file: 'redes_de_datos_integradoras_editado.json',
      expectedCount: 108,
      summary: 'Conceptos de varias unidades',
      parcial: 3
    },
    'p3-nat-pat': {
      id: 'p3-nat-pat',
      title: 'NAT / PAT',
      file: 'redes_de_datos_nat___pat_editado.json',
      expectedCount: 29,
      summary: 'Traducción de direcciones',
      parcial: 3
    },
    'p3-pregunteros': {
      id: 'p3-pregunteros',
      title: 'Pregunteros',
      file: 'redes_de_datos_pregunteros_editado.json',
      expectedCount: 90,
      summary: 'Preguntas de repaso',
      parcial: 3
    },
    'p3-seguridad': {
      id: 'p3-seguridad',
      title: 'Seguridad',
      file: 'redes_de_datos_seguridad_editado.json',
      expectedCount: 30,
      summary: 'Firewall, VPN e IPsec',
      parcial: 3
    },
    'p3-tcp': {
      id: 'p3-tcp',
      title: 'TCP',
      file: 'redes_de_datos_tcp_editado.json',
      expectedCount: 30,
      summary: 'Transporte confiable',
      parcial: 3
    },
    'p3-voz-ip': {
      id: 'p3-voz-ip',
      title: 'Voz sobre IP',
      file: 'redes_de_datos_voz___ip_editado.json',
      expectedCount: 30,
      summary: 'VoIP, SIP y RTP',
      parcial: 3
    }
  };

  const TOPIC_ICON_SVGS = {
    arquitectura: `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="7" rx="1.5"/><rect x="13" y="14" width="8" height="7" rx="1.5"/><path d="M7 10v4a2 2 0 0 0 2 2h4"/><circle cx="6" cy="6.5" r=".6" fill="currentColor"/><circle cx="16" cy="17.5" r=".6" fill="currentColor"/></svg>`,
    'acceso-medio': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 4-4 17h8L12 4Z"/><path d="M9 15h6"/><path d="M4.5 8.5a10 10 0 0 1 0 7"/><path d="M19.5 8.5a10 10 0 0 0 0 7"/><path d="M2 5a14 14 0 0 1 0 14"/><path d="M22 5a14 14 0 0 0 0 14"/></svg>`,
    ipv4: `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="7" height="5" rx="1"/><rect x="14" y="5" width="7" height="5" rx="1"/><rect x="3" y="14" width="7" height="5" rx="1"/><rect x="14" y="14" width="7" height="5" rx="1"/><circle cx="6.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="16.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="16.5" r=".5" fill="currentColor"/></svg>`,
    unidad1: `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 4-9 4-9-4 9-4Z"/><path d="m3 12 9 4 9-4"/><path d="m3 17 9 4 9-4"/></svg>`,
    unidad2: `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h2m3 0h2m3 0h2M7 15h2m3 0h2m3 0h2"/><path d="M8 3v2m8-2v2m-8 14v2m8-2v2"/></svg>`,
    unidad3: `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 18h4a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3"/><path d="M14 18h3"/></svg>`,
    'p2-unidad3': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 12h4a3 3 0 0 0 3-3V7"/><path d="M14 12h3m-3 0a3 3 0 0 1 0 6v1"/></svg>`,
    'p2-unidad4': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/><path d="m16 7 2 2-2 2"/></svg>`,
    'p3-aplicacion': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M7 6h.01M10 6h.01m1 6-2 2 2 2m4-4 2 2-2 2"/></svg>`,
    'p3-integradoras': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m10.2 10.2-3.8-3.8m7.4 3.8 3.8-3.8m-7.4 7.4-3.8 3.8m7.4-3.8 3.8 3.8"/></svg>`,
    'p3-nat-pat': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-3-3m5 3-3 3M20 16H6l3 3m-5-3 3-3"/><circle cx="5" cy="8" r="1"/><circle cx="19" cy="16" r="1"/></svg>`,
    'p3-pregunteros': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6a1.5 1.5 0 0 0-3-1 1.5 1.5 0 0 0-3 1ZM8 10l1.2 1.2L11 9.5m2 1h3m-8 4 1.2 1.2 1.8-1.7m2 1h3"/></svg>`,
    'p3-seguridad': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><rect x="9" y="10" width="6" height="5" rx="1"/><path d="M10 10V8a2 2 0 1 1 4 0v2"/></svg>`,
    'p3-tcp': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h12l-3-3m3 3-3 3M20 17H8l3 3m-3-3 3-3"/><path d="M5 12h14"/><path d="m9 12 2 2 4-4"/></svg>`,
    'p3-voz-ip': `<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-2 3a14 14 0 0 1-7-7l3-2-3-5Z"/><path d="M15 5a5 5 0 0 1 4 4m-4-8a9 9 0 0 1 7 7"/></svg>`
  };

  // Claves de localStorage
  const STORAGE_KEY_FAILED    = 'redes_quiz_failed_v2';
  const STORAGE_KEY_STARRED   = 'redes_quiz_starred_v2';
  const STORAGE_KEY_SCORES    = 'redes_quiz_scores_v2';
  const STORAGE_KEY_SOUND     = 'redes_quiz_sound_v2';
  const STORAGE_KEY_SURVIVAL  = 'redes_quiz_survival_streak';
  const STORAGE_KEY_ZEN       = 'redes_quiz_zen_mode';
  const STORAGE_KEY_SESSION   = 'redes_quiz_active_session_v1';
  const STORAGE_KEY_HISTORY   = 'redes_quiz_history_v1';

  // ==========================================
  // ESTADO GLOBAL DE LA APLICACIÓN
  // ==========================================
  const masterQuestionsByTopic = {};  // Banco general indexado por topicId
  let activeQuestions = [];           // Preguntas del cuestionario actual
  let currentIndex = 0;               // Pregunta actual (0-based)
  let currentTopicId = null;          // ID de tema o 'simulacro' | 'errors' | 'starred' | 'survival'
  let currentTopicTitle = '';
  let quizMode = 'practice';          // 'practice' | 'simulacro' | 'review' | 'flashcards' | 'survival'

  // Transición entre preguntas
  let isTransitioning = false;

  // Variables de configuración de longitud
  let pendingConfigTopicId = null;
  let pendingConfigTopicPool = null;  // para cuando se abre el modal desde datos externos
  let pendingConfigTopicTitle = '';

  // Variables del temporizador de Simulacro y seguimiento de sesión
  let timerInterval = null;
  let remainingSeconds = 45 * 60;
  let simulacroDurationSeconds = 45 * 60;
  let sessionStartTime = null;
  let sessionRecorded = false;
  let reviewSourceMode = 'practice';
  let lastSearchMatches = [];

  // ==========================================
  // ESTADO MODO SUPERVIVENCIA
  // ==========================================
  let survivalTimerInterval = null;
  let survivalTimeLeft = 30.0;       // 30 segundos por pregunta
  let survivalStreak = 0;
  let survivalBestStreak = 0;
  let survivalQIndex = 0;
  let survivalPool = [];             // Preguntas mezcladas de todos los temas
  let survivalCurrentQ = null;
  let survivalAnswered = false;
  let survivalLastKillerQ = null;
  let survivalKilledByTimeout = false;

  // ==========================================
  // ESTADO MODO FLASHCARDS (LEITNER)
  // ==========================================
  let isFlashcardMode = false;
  let flashcardIsFlipped = false;

  // ==========================================
  // ESTADO MODO ZEN
  // ==========================================
  let isZenMode = (localStorage.getItem(STORAGE_KEY_ZEN) === 'true');

  // ==========================================
  // ELEMENTOS DEL DOM
  // ==========================================
  const viewMenu      = document.getElementById('view-menu');
  const viewQuiz      = document.getElementById('view-quiz');
  const viewResults   = document.getElementById('view-results');
  const viewGameover  = document.getElementById('view-gameover');

  // Header & Audio
  const btnHeaderMenu   = document.getElementById('btn-header-menu');
  const btnHistoryOpen  = document.getElementById('btn-history-open');
  const badgeHistoryCount = document.getElementById('badge-history-count');
  const timerContainer  = document.getElementById('simulacro-timer-container');
  const timerDisplay    = document.getElementById('timer-display');
  const btnSoundToggle  = document.getElementById('btn-sound-toggle');
  const soundIconOn     = document.getElementById('sound-icon-on');
  const soundIconOff    = document.getElementById('sound-icon-off');

  // Reanudar sesión
  const resumeSessionBanner = document.getElementById('resume-session-banner');
  const resumeSessionTitle  = document.getElementById('resume-session-title');
  const resumeSessionMeta   = document.getElementById('resume-session-meta');
  const btnResumeSession    = document.getElementById('btn-resume-session');
  const btnDiscardSession   = document.getElementById('btn-discard-session');

  // Buscador
  const searchInput        = document.getElementById('global-search-input');
  const btnClearSearch     = document.getElementById('btn-clear-search');
  const searchResultsPanel = document.getElementById('search-results-panel');
  const searchResultsCount = document.getElementById('search-results-count');
  const searchResultsList  = document.getElementById('search-results-list');
  const btnCloseSearch     = document.getElementById('btn-close-search');

  // Modos de Estudio, KPIs y Simulacro en Menú
  const kpiTotalQuestions  = document.getElementById('kpi-total-questions');
  const kpiTopicsPracticed = document.getElementById('kpi-topics-practiced');
  const kpiAvgScore        = document.getElementById('kpi-avg-score');
  const btnStartSimulacro  = document.getElementById('btn-start-simulacro');
  const btnPracticeVisibleTopics = document.getElementById('btn-practice-visible-topics');
  const topicPartialFilter = document.getElementById('topic-partial-filter');
  const simulacroPartialFilter = document.getElementById('simulacro-partial-filter');
  const btnModeErrors      = document.getElementById('btn-mode-errors');
  const btnModeStarred     = document.getElementById('btn-mode-starred');
  const btnModeSurvival    = document.getElementById('btn-mode-survival');
  const badgeErrorsCount   = document.getElementById('badge-errors-count');
  const badgeStarredCount  = document.getElementById('badge-starred-count');
  const badgeSurvivalStreak = document.getElementById('badge-survival-streak');

  // Cuestionario Topbar
  const btnBackMenu       = document.getElementById('btn-back-menu');
  const quizModeLabel     = document.getElementById('quiz-mode-label');
  const quizTopicTitle    = document.getElementById('quiz-topic-title');
  const btnStarQuestion   = document.getElementById('btn-star-question');
  const starBtnLabel      = document.getElementById('star-btn-label');
  const btnShuffle        = document.getElementById('btn-shuffle');
  const btnRestart        = document.getElementById('btn-restart');
  const btnFormatToggle   = document.getElementById('btn-format-toggle');
  const formatToggleIcon  = document.getElementById('format-toggle-icon');
  const formatToggleLabel = document.getElementById('format-toggle-label');
  const btnZenToggle      = document.getElementById('btn-zen-toggle');
  const zenBtnLabel       = document.getElementById('zen-btn-label');
  const btnZenFloatingExit = document.getElementById('btn-zen-floating-exit');

  // Survival HUD
  const survivalHud          = document.getElementById('survival-hud');
  const survivalStreakVal     = document.getElementById('survival-streak-val');
  const survivalBestVal      = document.getElementById('survival-best-val');
  const survivalTimerDisplay = document.getElementById('survival-timer-display');
  const survivalTimerBar     = document.getElementById('survival-timer-bar');
  const survivalTimerBadge   = document.getElementById('survival-timer-badge');
  const survivalBonusBadge   = document.getElementById('survival-bonus-badge');

  // Estadísticas
  const statCurrent     = document.getElementById('stat-current');
  const statTotal       = document.getElementById('stat-total');
  const statCorrect     = document.getElementById('stat-correct');
  const statErrors      = document.getElementById('stat-errors');
  const statPrecision   = document.getElementById('stat-precision');
  const statAnswered    = document.getElementById('stat-answered');
  const statBoxCorrect  = document.getElementById('stat-box-correct');
  const statBoxErrors   = document.getElementById('stat-box-errors');
  const statBoxRate     = document.getElementById('stat-box-rate');
  const statBoxAnswered = document.getElementById('stat-box-answered');
  const progressBarFill = document.getElementById('progress-bar-fill');

  // Pregunta activa y contenedor con animación slide
  const questionCardWrapper = document.getElementById('question-card-wrapper');
  const questionContainer   = document.getElementById('question-container');
  const questionBadge       = document.getElementById('question-badge');
  const questionTopicPill   = document.getElementById('question-topic-pill');
  const questionStatusBadge = document.getElementById('question-status-badge');
  const questionText        = document.getElementById('question-text');
  const optionsList         = document.getElementById('options-list');
  const feedbackBox         = document.getElementById('feedback-box');
  const feedbackIcon        = document.getElementById('feedback-icon');
  const feedbackTitle       = document.getElementById('feedback-title');
  const feedbackContent     = document.getElementById('feedback-content');

  // Flashcard DOM
  const flashcardContainer      = document.getElementById('flashcard-container');
  const flashcardCard           = document.getElementById('flashcard-card');
  const flashcardBadge          = document.getElementById('flashcard-badge');
  const flashcardTopicPill      = document.getElementById('flashcard-topic-pill');
  const flashcardBackTopicPill  = document.getElementById('flashcard-back-topic-pill');
  const flashcardQuestionText   = document.getElementById('flashcard-question-text');
  const flashcardCorrectText    = document.getElementById('flashcard-correct-text');
  const flashcardInfoText       = document.getElementById('flashcard-info-text');
  const btnFcHard               = document.getElementById('btn-fc-hard');
  const btnFcMedium             = document.getElementById('btn-fc-medium');
  const btnFcEasy               = document.getElementById('btn-fc-easy');

  // Resultados flashcard
  const flashcardResultsSummary = document.getElementById('flashcard-results-summary');
  const fcResultsEasyCount      = document.getElementById('fc-results-easy-count');
  const fcResultsMediumCount    = document.getElementById('fc-results-medium-count');
  const fcResultsHardCount      = document.getElementById('fc-results-hard-count');

  // Navegación Quiz
  const btnPrev            = document.getElementById('btn-prev');
  const btnNext            = document.getElementById('btn-next');
  const btnFinishSimulacro = document.getElementById('btn-finish-simulacro');
  const jumpSelect         = document.getElementById('jump-select');
  const btnQuestionMap     = document.getElementById('btn-question-map');

  // Resultados
  const resultsTitle                  = document.getElementById('results-title');
  const resultsSubtitle               = document.getElementById('results-subtitle');
  const resultsPercentage             = document.getElementById('results-percentage');
  const resultsScoreLabel             = document.getElementById('results-score-label');
  const resultsGradeLabel             = document.getElementById('results-grade-label');
  const resultsTotal                  = document.getElementById('results-total');
  const resultsCorrect                = document.getElementById('results-correct');
  const resultsErrors                 = document.getElementById('results-errors');
  const simulacroBreakdownContainer   = document.getElementById('simulacro-breakdown-container');
  const simulacroBreakdownList        = document.getElementById('simulacro-breakdown-list');
  const btnResultsReview              = document.getElementById('btn-results-review');
  const btnResultsRetryErrors         = document.getElementById('btn-results-retry-errors');
  const btnRetryErrorsLabel           = document.getElementById('btn-retry-errors-label');
  const btnResultsRetry               = document.getElementById('btn-results-retry');
  const btnResultsShuffle             = document.getElementById('btn-results-shuffle');
  const btnResultsMenu                = document.getElementById('btn-results-menu');

  // Game Over (Survival)
  const gameoverReasonText      = document.getElementById('gameover-reason-text');
  const gameoverStreakNumber    = document.getElementById('gameover-streak-number');
  const gameoverBestRecordNumber = document.getElementById('gameover-best-record-number');
  const gameoverNewRecordBadge  = document.getElementById('gameover-new-record-badge');
  const gameoverQuestionText    = document.getElementById('gameover-question-text');
  const gameoverCauseBadge      = document.getElementById('gameover-cause-badge');
  const gameoverUserAnsRow      = document.getElementById('gameover-user-ans-row');
  const gameoverUserAnsText     = document.getElementById('gameover-user-ans-text');
  const gameoverCorrectAnsText  = document.getElementById('gameover-correct-ans-text');
  const gameoverInfoText        = document.getElementById('gameover-info-text');
  const btnGameoverRetry        = document.getElementById('btn-gameover-retry');
  const btnGameoverMenu         = document.getElementById('btn-gameover-menu');

  // Modal Longitud
  const modalLengthConfig      = document.getElementById('modal-length-config');
  const modalConfigTopicTitle  = document.getElementById('modal-config-topic-title');
  const modalConfigTotalCount  = document.getElementById('modal-config-total-count');
  const configShuffleCheckbox  = document.getElementById('config-shuffle-checkbox');
  const btnStartConfiguredQuiz = document.getElementById('btn-start-configured-quiz');
  const btnCancelConfig        = document.getElementById('btn-cancel-config');

  // Carga Manual / CORS
  const btnManualLoad      = document.getElementById('btn-manual-load');
  const manualFileInput    = document.getElementById('manual-file-input');
  const corsModal          = document.getElementById('cors-modal');
  const corsModalFilename  = document.getElementById('cors-modal-filename');
  const corsModalFilebtn   = document.getElementById('cors-modal-filebtn');
  const btnModalPickFile   = document.getElementById('btn-modal-pick-file');
  const btnModalClose      = document.getElementById('btn-modal-close');
  const questionMapModal   = document.getElementById('question-map-modal');
  const questionMapTitle   = document.getElementById('question-map-title');
  const questionMapSubtitle = document.getElementById('question-map-subtitle');
  const btnCloseQuestionMap = document.getElementById('btn-close-question-map');
  const questionMapGrid    = document.getElementById('question-map-grid');
  const historyModal       = document.getElementById('history-modal');
  const btnCloseHistory    = document.getElementById('btn-close-history');
  const historyList        = document.getElementById('history-list');
  const btnClearHistory    = document.getElementById('btn-clear-history');
  const btnDoneHistory     = document.getElementById('btn-done-history');
  const simulacroConfigModal = document.getElementById('simulacro-config-modal');
  const btnLaunchSimulacro   = document.getElementById('btn-launch-simulacro');
  const btnCancelSimulacroConfig = document.getElementById('btn-cancel-simulacro-config');
  const appDialogModal     = document.getElementById('app-dialog-modal');
  const appDialogIcon      = document.getElementById('app-dialog-icon');
  const appDialogTitle     = document.getElementById('app-dialog-title');
  const appDialogMessage   = document.getElementById('app-dialog-message');
  const btnDialogCancel    = document.getElementById('btn-dialog-cancel');
  const btnDialogConfirm   = document.getElementById('btn-dialog-confirm');
  const toastEl            = document.getElementById('toast');

  // ==========================================
  // MOTOR 1: FONDO DE TOPOLOGÍA DE RED (CANVAS)
  // ==========================================
  const bgCanvas = document.getElementById('network-bg-canvas');
  let bgCtx = null;
  let bgWidth = 0;
  let bgHeight = 0;
  let bgDpr = 1;
  let bgParticles = [];
  let bgAnimFrame = null;
  let bgLastFrameTime = 0;
  const BG_FRAME_INTERVAL = 1000 / 30; // ~30 fps para ahorrar batería/CPU
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mousePos = { x: -9999, y: -9999 };

  function initNetworkBackground() {
    if (!bgCanvas) return;
    bgCtx = bgCanvas.getContext('2d');

    function resizeBg() {
      bgWidth = window.innerWidth;
      bgHeight = window.innerHeight;
      bgDpr = Math.min(window.devicePixelRatio || 1, 2);
      bgCanvas.width = Math.floor(bgWidth * bgDpr);
      bgCanvas.height = Math.floor(bgHeight * bgDpr);
      bgCanvas.style.width = `${bgWidth}px`;
      bgCanvas.style.height = `${bgHeight}px`;
      bgCtx.setTransform(bgDpr, 0, 0, bgDpr, 0, 0);
      createNetworkNodes();
      if (prefersReducedMotion) {
        drawNetworkFrame(false);
      }
    }

    function createNetworkNodes() {
      bgParticles = [];
      const count = bgWidth < 768 ? 24 : 46;
      for (let i = 0; i < count; i++) {
        bgParticles.push({
          x: Math.random() * bgWidth,
          y: Math.random() * bgHeight,
          vx: (Math.random() - 0.5) * 0.7,
          vy: (Math.random() - 0.5) * 0.7,
          radius: Math.random() * 1.5 + 1.2,
          pulse: Math.random() * Math.PI * 2
        });
      }
    }

    window.addEventListener('resize', resizeBg);
    window.addEventListener('mousemove', (e) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
      mousePos.x = -9999;
      mousePos.y = -9999;
    });

    resizeBg();
    if (!prefersReducedMotion) {
      bgAnimFrame = requestAnimationFrame(renderNetworkBackground);
    }

    document.addEventListener('visibilitychange', () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        cancelAnimationFrame(bgAnimFrame);
        bgAnimFrame = null;
      } else if (!bgAnimFrame) {
        bgLastFrameTime = 0;
        bgAnimFrame = requestAnimationFrame(renderNetworkBackground);
      }
    });
  }

  function drawNetworkFrame(animate = true) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, bgWidth, bgHeight);

    const maxDist = bgWidth < 768 ? 100 : 135;
    const maxDistSq = maxDist * maxDist;

    for (let i = 0; i < bgParticles.length; i++) {
      const p = bgParticles[i];
      if (animate) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.04;

        if (p.x < 0 || p.x > bgWidth) p.vx *= -1;
        if (p.y < 0 || p.y > bgHeight) p.vy *= -1;
      }

      const glowAlpha = 0.4 + Math.sin(p.pulse) * 0.2;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      bgCtx.fillStyle = `rgba(56, 189, 248, ${glowAlpha})`;
      bgCtx.fill();

      for (let j = i + 1; j < bgParticles.length; j++) {
        const p2 = bgParticles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < maxDistSq) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / maxDist) * 0.16;
          bgCtx.beginPath();
          bgCtx.moveTo(p.x, p.y);
          bgCtx.lineTo(p2.x, p2.y);
          bgCtx.strokeStyle = `rgba(14, 165, 233, ${alpha})`;
          bgCtx.lineWidth = 1;
          bgCtx.stroke();
        }
      }

      const mdx = p.x - mousePos.x;
      const mdy = p.y - mousePos.y;
      const mdistSq = mdx * mdx + mdy * mdy;
      if (mdistSq < 16000) {
        const mdist = Math.sqrt(mdistSq);
        const alpha = (1 - mdist / 126) * 0.35;
        bgCtx.beginPath();
        bgCtx.moveTo(p.x, p.y);
        bgCtx.lineTo(mousePos.x, mousePos.y);
        bgCtx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        bgCtx.lineWidth = 1.2;
        bgCtx.stroke();
      }
    }
  }

  function renderNetworkBackground(timestamp) {
    if (!bgCtx || prefersReducedMotion) return;
    if (!bgLastFrameTime || (timestamp - bgLastFrameTime) >= BG_FRAME_INTERVAL) {
      bgLastFrameTime = timestamp;
      drawNetworkFrame(true);
    }
    bgAnimFrame = requestAnimationFrame(renderNetworkBackground);
  }

  // ==========================================
  // MOTOR 2: SINTETIZADOR DE AUDIO (WEB AUDIO API)
  // ==========================================
  let audioCtx = null;
  let isSoundEnabled = (localStorage.getItem(STORAGE_KEY_SOUND) !== 'false');

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function initSoundUI() {
    updateSoundButtonUI();
    btnSoundToggle.addEventListener('click', toggleSoundSetting);
  }

  function toggleSoundSetting() {
    isSoundEnabled = !isSoundEnabled;
    localStorage.setItem(STORAGE_KEY_SOUND, isSoundEnabled ? 'true' : 'false');
    updateSoundButtonUI();
    if (isSoundEnabled) {
      playClickSound();
      showToast('Sonido activado 🔊');
    } else {
      showToast('Sonido silenciado 🔇');
    }
  }

  function updateSoundButtonUI() {
    if (isSoundEnabled) {
      soundIconOn.style.display = 'block';
      soundIconOff.style.display = 'none';
      btnSoundToggle.classList.remove('is-muted');
      btnSoundToggle.title = 'Sonido activado (Atajo: U)';
    } else {
      soundIconOn.style.display = 'none';
      soundIconOff.style.display = 'block';
      btnSoundToggle.classList.add('is-muted');
      btnSoundToggle.title = 'Sonido silenciado (Atajo: U)';
    }
  }

  function playClickSound() {
    if (!isSoundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.035);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch (e) {}
  }

  function playCorrectSound() {
    if (!isSoundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);
      gain1.gain.setValueAtTime(0.06, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.18);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.07);
      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.setValueAtTime(0.08, now + 0.07);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.07);
      osc2.stop(now + 0.32);
    } catch (e) {}
  }

  function playWrongSound() {
    if (!isSoundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.14);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } catch (e) {}
  }

  function playFanfareSound() {
    if (!isSoundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.07, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.28);
      });
    } catch (e) {}
  }

  function playFlipSound() {
    if (!isSoundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(640, now + 0.08);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {}
  }

  function playUrgentTick() {
    if (!isSoundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (e) {}
  }

  // ==========================================
  // MOTOR 3: CONFETI PARA CELEBRACIONES
  // ==========================================
  const confettiCanvas = document.getElementById('confetti-canvas');
  let confettiCtx = null;
  let confettiParticles = [];
  let confettiAnimFrame = null;

  function initConfetti() {
    if (!confettiCanvas) return;
    confettiCtx = confettiCanvas.getContext('2d');
    function resizeConfetti() {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeConfetti);
    resizeConfetti();
  }

  function triggerConfetti() {
    if (!confettiCanvas || !confettiCtx) return;
    confettiParticles = [];
    const colors = ['#38bdf8', '#0ea5e9', '#10b981', '#fbbf24', '#f43f5e', '#a855f7'];
    const particleCount = 120;
    const width = confettiCanvas.width;
    const height = confettiCanvas.height;

    for (let i = 0; i < particleCount; i++) {
      confettiParticles.push({
        x: width * 0.5 + (Math.random() - 0.5) * 200,
        y: height * 0.65,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 14 - 6,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        alpha: 1,
        gravity: 0.38
      });
    }

    if (confettiAnimFrame) cancelAnimationFrame(confettiAnimFrame);
    renderConfetti();
    playFanfareSound();
  }

  function renderConfetti() {
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    let activeCount = 0;
    for (let i = 0; i < confettiParticles.length; i++) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;

      if (p.y > confettiCanvas.height * 0.4) {
        p.alpha -= 0.007;
      }

      if (p.alpha > 0 && p.y < confettiCanvas.height + 50) {
        activeCount++;
        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.globalAlpha = Math.max(0, p.alpha);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.6);
        confettiCtx.restore();
      }
    }

    if (activeCount > 0) {
      confettiAnimFrame = requestAnimationFrame(renderConfetti);
    } else {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // ==========================================
  // INICIALIZACIÓN DE DATOS (OFFLINE Y FETCH)
  // ==========================================

  initNetworkBackground();
  initSoundUI();
  initConfetti();

  if (typeof window.REDES_DATA === 'object' && window.REDES_DATA !== null) {
    for (const key in window.REDES_DATA) {
      if (Array.isArray(window.REDES_DATA[key])) {
        masterQuestionsByTopic[key] = window.REDES_DATA[key];
      }
    }
  }

  renderAdditionalTopicCards();
  updateTopicCardIcons();
  updateTopicPartialFilter();
  preloadAllTopics();
  updateMenuBadges();
  updateTopicBestScoresUI();
  updateTopicCardCounters();
  applyZenMode(isZenMode, false);
  updateSurvivalBestBadge();
  updateHistoryBadge();
  renderResumeBanner();

  // ==========================================
  // EVENT LISTENERS
  // ==========================================

  // Tarjetas de tema -> abre el selector de longitud
  document.querySelectorAll('.topic-card').forEach(card => {
    card.addEventListener('click', () => {
      playClickSound();
      const topicId = card.getAttribute('data-topic-id');
      if (topicId === 'global') {
        const partial = getSelectedParcialFilter();
        openLengthConfigModal('global', collectQuestionsForParcial(partial), getParcialTitle(partial));
      } else if (TOPICS[topicId]) {
        openLengthConfigModal(topicId);
      }
    });
  });

  if (topicPartialFilter) {
    topicPartialFilter.addEventListener('change', updateTopicPartialFilter);
  }
  if (btnPracticeVisibleTopics) {
    btnPracticeVisibleTopics.addEventListener('click', () => {
      playClickSound();
      const partial = getSelectedParcialFilter();
      openLengthConfigModal('global', collectQuestionsForParcial(partial), getParcialTitle(partial));
    });
  }

  // Modal de Longitud
  btnStartConfiguredQuiz.addEventListener('click', () => {
    playClickSound();
    startConfiguredTopicQuiz();
  });

  btnCancelConfig.addEventListener('click', () => {
    playClickSound();
    modalLengthConfig.style.display = 'none';
  });

  // Modo Simulacro Integrador (abre configurador)
  btnStartSimulacro.addEventListener('click', () => {
    playClickSound();
    simulacroConfigModal.style.display = 'flex';
  });

  if (btnLaunchSimulacro) {
    btnLaunchSimulacro.addEventListener('click', () => {
      playClickSound();
      const presetEl = document.querySelector('input[name="simulacro-preset"]:checked');
      const preset = presetEl ? presetEl.value : 'standard';
      simulacroConfigModal.style.display = 'none';
      const partial = simulacroPartialFilter ? simulacroPartialFilter.value : 'all';
      startSimulacroExam(preset, partial);
    });
  }

  if (btnCancelSimulacroConfig) {
    btnCancelSimulacroConfig.addEventListener('click', () => {
      playClickSound();
      simulacroConfigModal.style.display = 'none';
    });
  }

  // Reanudar o descartar sesión guardada
  if (btnResumeSession) {
    btnResumeSession.addEventListener('click', () => {
      playClickSound();
      resumeSavedSession();
    });
  }
  if (btnDiscardSession) {
    btnDiscardSession.addEventListener('click', async () => {
      playClickSound();
      const ok = await showConfirmDialog({
        title: 'Descartar sesión guardada',
        message: '¿Querés descartar el intento guardado en curso?',
        confirmText: 'Descartar',
        danger: true
      });
      if (ok) {
        clearActiveSession();
        showToast('Sesión guardada descartada');
      }
    });
  }

  // Mapa visual de preguntas
  if (btnQuestionMap) {
    btnQuestionMap.addEventListener('click', () => {
      playClickSound();
      openQuestionMapModal();
    });
  }
  if (btnCloseQuestionMap) {
    btnCloseQuestionMap.addEventListener('click', () => {
      playClickSound();
      questionMapModal.style.display = 'none';
    });
  }

  // Historial de intentos
  if (btnHistoryOpen) {
    btnHistoryOpen.addEventListener('click', () => {
      playClickSound();
      openHistoryModal();
    });
  }
  if (btnCloseHistory) {
    btnCloseHistory.addEventListener('click', () => {
      historyModal.style.display = 'none';
    });
  }
  if (btnDoneHistory) {
    btnDoneHistory.addEventListener('click', () => {
      historyModal.style.display = 'none';
    });
  }
  if (btnClearHistory) {
    btnClearHistory.addEventListener('click', async () => {
      playClickSound();
      const ok = await showConfirmDialog({
        title: 'Limpiar historial',
        message: '¿Querés borrar todo el historial de intentos y simulacros?',
        confirmText: 'Borrar todo',
        danger: true
      });
      if (ok) {
        localStorage.removeItem(STORAGE_KEY_HISTORY);
        updateHistoryBadge();
        renderHistoryList();
        showToast('Historial borrado');
      }
    });
  }

  // Modos de Repaso
  btnModeErrors.addEventListener('click', () => {
    playClickSound();
    startRepasoErrors();
  });

  btnModeStarred.addEventListener('click', () => {
    playClickSound();
    startRepasoStarred();
  });

  // Modo Supervivencia
  btnModeSurvival.addEventListener('click', () => {
    playClickSound();
    startSurvivalMode();
  });

  // Botón estrella en el quiz
  btnStarQuestion.addEventListener('click', () => {
    playClickSound();
    toggleCurrentQuestionStar();
  });

  // Botones de volver al menú
  btnHeaderMenu.addEventListener('click', () => {
    playClickSound();
    confirmExitToMenu();
  });
  btnBackMenu.addEventListener('click', () => {
    playClickSound();
    confirmExitToMenu();
  });
  btnResultsMenu.addEventListener('click', () => {
    playClickSound();
    showMenuView();
  });

  // Mezclar y Reiniciar
  btnShuffle.addEventListener('click', () => {
    playClickSound();
    shuffleCurrentQuiz();
  });
  btnRestart.addEventListener('click', async () => {
    playClickSound();
    const ok = await showConfirmDialog({
      title: 'Reiniciar cuestionario',
      message: '¿Deseás reiniciar este cuestionario desde la primera pregunta? Se borrarán las respuestas de esta sesión.',
      confirmText: 'Reiniciar',
      danger: true
    });
    if (ok) {
      resetCurrentQuiz();
    }
  });

  // Formato toggle (quiz <-> flashcards)
  btnFormatToggle.addEventListener('click', () => {
    playClickSound();
    toggleFlashcardMode();
  });

  // Modo Zen
  btnZenToggle.addEventListener('click', () => {
    playClickSound();
    toggleZenMode();
  });
  btnZenFloatingExit.addEventListener('click', () => {
    playClickSound();
    toggleZenMode();
  });

  // Navegación
  btnPrev.addEventListener('click', () => {
    playClickSound();
    goToPrevQuestion();
  });
  btnNext.addEventListener('click', () => {
    playClickSound();
    handleNextButtonClick();
  });
  btnFinishSimulacro.addEventListener('click', () => {
    playClickSound();
    promptFinishSimulacro();
  });

  jumpSelect.addEventListener('change', (e) => {
    if (isTransitioning) {
      jumpSelect.value = currentIndex;
      return;
    }
    playClickSound();
    const idx = parseInt(e.target.value, 10);
    if (!isNaN(idx) && idx >= 0 && idx < activeQuestions.length && idx !== currentIndex) {
      const dir = idx > currentIndex ? 'next' : 'prev';
      currentIndex = idx;
      if (quizMode === 'flashcards') {
        renderCurrentFlashcard();
      } else {
        renderCurrentQuestion(dir);
      }
      saveActiveSession();
    }
  });

  // Resultados
  btnResultsReview.addEventListener('click', () => {
    playClickSound();
    startReviewMode();
  });
  if (btnResultsRetryErrors) {
    btnResultsRetryErrors.addEventListener('click', () => {
      playClickSound();
      startRetrySessionErrors();
    });
  }
  btnResultsRetry.addEventListener('click', () => {
    playClickSound();
    resetCurrentQuiz();
  });
  btnResultsShuffle.addEventListener('click', () => {
    playClickSound();
    shuffleCurrentQuiz();
  });

  // Game Over (Survival)
  btnGameoverRetry.addEventListener('click', () => {
    playClickSound();
    startSurvivalMode();
  });
  btnGameoverMenu.addEventListener('click', () => {
    playClickSound();
    showMenuView();
  });

  // Flashcard flip
  flashcardCard.addEventListener('click', (e) => {
    if (e.target.closest('.flashcard-rating-bar')) return;
    flipFlashcard();
  });

  // Flashcard rating buttons
  btnFcHard.addEventListener('click', () => {
    playClickSound();
    rateFlashcard('hard');
  });
  btnFcMedium.addEventListener('click', () => {
    playClickSound();
    rateFlashcard('medium');
  });
  btnFcEasy.addEventListener('click', () => {
    playClickSound();
    rateFlashcard('easy');
  });

  // Buscador en tiempo real
  let searchDebounce = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      handleSearch(searchInput.value.trim());
    }, 150);
  });
  btnClearSearch.addEventListener('click', clearSearch);
  btnCloseSearch.addEventListener('click', clearSearch);

  // Carga manual de JSON
  btnManualLoad.addEventListener('click', () => {
    playClickSound();
    manualFileInput.value = '';
    manualFileInput.click();
  });
  manualFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) readJsonFromFile(file);
  });

  // Modal CORS
  btnModalPickFile.addEventListener('click', () => {
    corsModal.style.display = 'none';
    manualFileInput.value = '';
    manualFileInput.click();
  });
  btnModalClose.addEventListener('click', () => {
    corsModal.style.display = 'none';
  });

  // Cerrar modales al hacer click en el backdrop
  modalLengthConfig.addEventListener('click', (e) => {
    if (e.target === modalLengthConfig) modalLengthConfig.style.display = 'none';
  });
  corsModal.addEventListener('click', (e) => {
    if (e.target === corsModal) corsModal.style.display = 'none';
  });
  if (questionMapModal) {
    questionMapModal.addEventListener('click', (e) => {
      if (e.target === questionMapModal) questionMapModal.style.display = 'none';
    });
  }
  if (historyModal) {
    historyModal.addEventListener('click', (e) => {
      if (e.target === historyModal) historyModal.style.display = 'none';
    });
  }
  if (simulacroConfigModal) {
    simulacroConfigModal.addEventListener('click', (e) => {
      if (e.target === simulacroConfigModal) simulacroConfigModal.style.display = 'none';
    });
  }

  // Atajos de teclado
  document.addEventListener('keydown', handleKeyboardShortcuts);

  // ==========================================
  // FUNCIONES DE CARGA Y ALMACENAMIENTO
  // ==========================================

  function getStoredItems(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function setStoredItems(key, items) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch (e) {}
  }

  function getQuestionKey(q) {
    return (q.topicId || 'general') + '::' + q.q.trim();
  }

  function handleAnswerPersistence(q, isCorrect) {
    const failedList = getStoredItems(STORAGE_KEY_FAILED);
    const qKey = getQuestionKey(q);
    const existingIndex = failedList.findIndex(item => getQuestionKey(item) === qKey);

    if (isCorrect) {
      if (existingIndex !== -1) {
        failedList.splice(existingIndex, 1);
        setStoredItems(STORAGE_KEY_FAILED, failedList);
        updateMenuBadges();
      }
    } else {
      if (existingIndex === -1) {
        failedList.push({
          topicId: q.topicId || currentTopicId,
          topicTitle: q.topicTitle || currentTopicTitle,
          q: q.q,
          options: [...q.options],
          a: q.a,
          info: q.info
        });
        setStoredItems(STORAGE_KEY_FAILED, failedList);
        updateMenuBadges();
      }
    }
  }

  function toggleCurrentQuestionStar() {
    if (!activeQuestions || activeQuestions.length === 0) return;
    const q = activeQuestions[currentIndex];
    const starredList = getStoredItems(STORAGE_KEY_STARRED);
    const qKey = getQuestionKey(q);
    const idx = starredList.findIndex(item => getQuestionKey(item) === qKey);

    if (idx !== -1) {
      starredList.splice(idx, 1);
      setStoredItems(STORAGE_KEY_STARRED, starredList);
      showToast('Pregunta desmarcada de favoritas');
    } else {
      starredList.push({
        topicId: q.topicId || currentTopicId,
        topicTitle: q.topicTitle || currentTopicTitle,
        q: q.q,
        options: [...q.options],
        a: q.a,
        info: q.info
      });
      setStoredItems(STORAGE_KEY_STARRED, starredList);
      showToast('⭐ Pregunta guardada en Marcadas');
    }

    updateStarButtonUI();
    updateMenuBadges();
  }

  function isCurrentQuestionStarred() {
    if (!activeQuestions || activeQuestions.length === 0) return false;
    const q = activeQuestions[currentIndex];
    const starredList = getStoredItems(STORAGE_KEY_STARRED);
    const qKey = getQuestionKey(q);
    return starredList.some(item => getQuestionKey(item) === qKey);
  }

  const ICON_FLASHCARD_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="16" height="14" rx="2"/><path d="M6 2h14a2 2 0 0 1 2 2v12"/></svg>`;
  const ICON_QUIZ_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`;

  function updateStarButtonUI() {
    const isStarred = isCurrentQuestionStarred();
    if (isStarred) {
      btnStarQuestion.classList.add('is-starred');
      starBtnLabel.textContent = 'Marcada';
    } else {
      btnStarQuestion.classList.remove('is-starred');
      starBtnLabel.textContent = 'Marcar';
    }
  }

  function updateMenuBadges() {
    const failedList  = getStoredItems(STORAGE_KEY_FAILED);
    const starredList = getStoredItems(STORAGE_KEY_STARRED);
    badgeErrorsCount.textContent  = `${failedList.length} falladas`;
    badgeStarredCount.textContent = `${starredList.length} guardadas`;
  }

  function updateSurvivalBestBadge() {
    const best = parseInt(localStorage.getItem(STORAGE_KEY_SURVIVAL) || '0', 10);
    survivalBestStreak = best;
    if (badgeSurvivalStreak) {
      badgeSurvivalStreak.textContent = `Récord: ${best}`;
    }
  }

  function updateTopicCardCounters() {
    let totalBank = 0;
    for (const topicId in TOPICS) {
      const topic = TOPICS[topicId];
      const count = (masterQuestionsByTopic[topicId] && masterQuestionsByTopic[topicId].length)
                    ? masterQuestionsByTopic[topicId].length
                    : topic.expectedCount;
      totalBank += count;
      const metaEl = document.getElementById(`card-meta-${topicId}`);
      if (metaEl) {
        metaEl.innerHTML = `${count} preguntas &bull; ${topic.summary}`;
      }
    }
    if (kpiTotalQuestions) {
      kpiTotalQuestions.textContent = totalBank;
    }
  }

  function renderAdditionalTopicCards() {
    const grid = document.querySelector('.topics-grid');
    if (!grid) return;

    [2, 3].forEach(parcial => {
      const heading = document.createElement('div');
      heading.className = 'topic-group-title';
      heading.dataset.partialHeading = String(parcial);
      heading.textContent = `Parcial ${parcial}`;
      grid.appendChild(heading);

      Object.keys(TOPICS).filter(topicId => TOPICS[topicId].parcial === parcial).forEach(topicId => {
        const topic = TOPICS[topicId];
        const iconSvg = TOPIC_ICON_SVGS[topicId];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'topic-card';
        card.dataset.topicId = topicId;
        card.dataset.parcial = String(topic.parcial);
        card.innerHTML = `
          <div class="topic-card-top">
            <div class="topic-card-icon">
              ${iconSvg}
            </div>
            <span id="score-badge-${escapeHtml(topicId)}" class="topic-best-score">Sin intentos</span>
          </div>
          <div class="topic-card-content">
            <h3 class="topic-card-title">${escapeHtml(topic.title)}</h3>
            <span id="card-meta-${escapeHtml(topicId)}" class="topic-card-meta"></span>
          </div>
          <div class="topic-card-progress">
            <div id="topic-progress-${escapeHtml(topicId)}" class="topic-card-progress-fill"></div>
          </div>
        `;
        grid.appendChild(card);
      });
    });
  }

  function updateTopicCardIcons() {
    document.querySelectorAll('.topic-card[data-topic-id]').forEach(card => {
      const icon = TOPIC_ICON_SVGS[card.dataset.topicId];
      const iconContainer = card.querySelector('.topic-card-icon');
      if (icon && iconContainer) iconContainer.innerHTML = icon;
    });
  }

  function getSelectedParcialFilter() {
    return topicPartialFilter ? topicPartialFilter.value : 'all';
  }

  function updateTopicPartialFilter() {
    const grid = document.querySelector('.topics-grid');
    if (!grid) return;

    const selected = getSelectedParcialFilter();
    grid.querySelectorAll('.topic-card[data-topic-id]').forEach(card => {
      card.style.display = selected === 'all' || card.dataset.parcial === selected ? '' : 'none';
    });
    grid.querySelectorAll('[data-partial-heading]').forEach(heading => {
      const hasVisibleCards = Array.from(grid.querySelectorAll(`.topic-card[data-parcial="${heading.dataset.partialHeading}"]`))
        .some(card => card.style.display !== 'none');
      heading.style.display = hasVisibleCards ? '' : 'none';
    });
  }

  function collectQuestionsForParcial(parcial = 'all') {
    const questions = [];
    Object.keys(TOPICS).forEach(topicId => {
      const topic = TOPICS[topicId];
      if (parcial !== 'all' && String(topic.parcial) !== String(parcial)) return;
      (masterQuestionsByTopic[topicId] || []).forEach(question => {
        questions.push({ ...question, topicId, topicTitle: topic.title });
      });
    });
    return questions;
  }

  function getParcialTitle(parcial) {
    return parcial === 'all' ? 'Práctica Global' : `Práctica Parcial ${parcial}`;
  }

  function saveBestScoreForTopic(topicId, percentage) {
    if (!topicId || ['simulacro', 'errors', 'starred', 'survival', 'global'].includes(topicId)) return;
    try {
      const scores = JSON.parse(localStorage.getItem(STORAGE_KEY_SCORES) || '{}');
      const prev = scores[topicId] || 0;
      if (percentage > prev) {
        scores[topicId] = percentage;
        localStorage.setItem(STORAGE_KEY_SCORES, JSON.stringify(scores));
        updateTopicBestScoresUI();
      }
    } catch (e) {}
  }

  function updateTopicBestScoresUI() {
    try {
      const scores = JSON.parse(localStorage.getItem(STORAGE_KEY_SCORES) || '{}');
      const topicIds = Object.keys(TOPICS);
      let practicedCount = 0;
      let scoreSum = 0;

      for (const topicId of topicIds) {
        const badge = document.getElementById(`score-badge-${topicId}`);
        const progressEl = document.getElementById(`topic-progress-${topicId}`);
        const val = scores[topicId];

        if (val !== undefined) {
          practicedCount++;
          scoreSum += val;
          if (badge) {
            badge.textContent = `Mejor: ${val}%`;
            badge.classList.add('has-score');
          }
          if (progressEl) {
            progressEl.style.width = `${Math.max(4, Math.min(100, val))}%`;
            progressEl.classList.remove('tier-high', 'tier-mid', 'tier-low');
            progressEl.classList.add(val >= 80 ? 'tier-high' : val >= 60 ? 'tier-mid' : 'tier-low');
          }
        } else {
          if (badge) {
            badge.textContent = 'Sin intentos';
            badge.classList.remove('has-score');
          }
          if (progressEl) {
            progressEl.style.width = '0%';
            progressEl.classList.remove('tier-high', 'tier-mid', 'tier-low');
          }
        }
      }

      if (kpiTopicsPracticed) {
        kpiTopicsPracticed.textContent = `${practicedCount} / ${topicIds.length}`;
      }
      if (kpiAvgScore) {
        kpiAvgScore.textContent = practicedCount > 0 ? `${Math.round(scoreSum / practicedCount)}%` : '—';
      }
    } catch (e) {}
  }

  async function preloadAllTopics() {
    const missingKeys = Object.keys(TOPICS).filter(
      key => !Array.isArray(masterQuestionsByTopic[key]) || masterQuestionsByTopic[key].length === 0
    );
    if (missingKeys.length === 0) return;

    let updated = false;
    for (const key of missingKeys) {
      try {
        const res = await fetch(TOPICS[key].file);
        if (res.ok) {
          const data = await res.json();
          masterQuestionsByTopic[key] = data;
          updated = true;
        }
      } catch (e) {}
    }
    if (updated) {
      updateTopicCardCounters();
    }
  }

  // ==========================================
  // BUSCADOR RÁPIDO EN TIEMPO REAL
  // ==========================================

  function handleSearch(query) {
    if (!query || query.length < 2) {
      searchResultsPanel.style.display = 'none';
      btnClearSearch.style.display = 'none';
      return;
    }

    btnClearSearch.style.display = 'block';
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = [];

    for (const topicKey in TOPICS) {
      const topic = TOPICS[topicKey];
      const list = masterQuestionsByTopic[topicKey] || [];

      list.forEach((item) => {
        const qLower = item.q.toLowerCase();
        const infoLower = (item.info || '').toLowerCase();
        const correctOpt = item.options[item.a] || '';
        const optLower = correctOpt.toLowerCase();
        const matchAll = terms.every(t => qLower.includes(t) || infoLower.includes(t) || optLower.includes(t));
        if (matchAll) {
          matches.push({
            topicId: topicKey,
            topicTitle: topic.title,
            parcial: topic.parcial,
            q: item.q,
            options: item.options,
            a: item.a,
            info: item.info || 'Sin explicación adicional.',
            correctText: correctOpt
          });
        }
      });
    }

    renderSearchResults(matches, terms);
  }

  function renderSearchResults(matches, terms) {
    searchResultsPanel.style.display = 'flex';
    searchResultsCount.textContent = `${matches.length} concepto${matches.length === 1 ? '' : 's'} encontrado${matches.length === 1 ? '' : 's'}`;

    if (matches.length === 0) {
      lastSearchMatches = [];
      searchResultsList.innerHTML = `
        <div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.95rem;">
          No se encontraron preguntas o conceptos que coincidan con la búsqueda.
        </div>
      `;
      return;
    }

    const starredSet = new Set(getStoredItems(STORAGE_KEY_STARRED).map(getQuestionKey));
    const displayed = matches.slice(0, 25);
    lastSearchMatches = displayed;

    searchResultsList.innerHTML = displayed.map((item, idx) => {
      const highlightedQ    = highlightMatch(item.q, terms);
      const highlightedInfo = highlightMatch(item.info, terms);
      const highlightedOpt  = highlightMatch(item.correctText, terms);
      const isStarred = starredSet.has(getQuestionKey(item));
      return `
        <div class="search-result-card">
          <div class="search-result-top">
            <span class="search-result-topic">${escapeHtml(item.topicTitle)} · Parcial ${escapeHtml(String(item.parcial))}</span>
            <div class="search-result-actions">
              <button type="button" class="search-action-btn ${isStarred ? 'is-starred' : ''}" data-action="star-search" data-match-idx="${idx}">
                ${isStarred ? '★ Marcada' : '☆ Marcar'}
              </button>
              <button type="button" class="search-action-btn" data-action="practice-search" data-topic-id="${escapeHtml(item.topicId)}">
                Practicar tema
              </button>
            </div>
          </div>
          <div class="search-result-q">${highlightedQ}</div>
          <div class="search-result-correct">
            <strong>Respuesta correcta:</strong> ${highlightedOpt}
          </div>
          <div class="search-result-info">
            <strong>Explicación:</strong> ${highlightedInfo}
          </div>
        </div>
      `;
    }).join('');

    if (matches.length > 25) {
      const more = document.createElement('div');
      more.style.textAlign = 'center';
      more.style.color = 'var(--text-muted)';
      more.style.fontSize = '0.85rem';
      more.style.padding = '8px';
      more.textContent = `Mostrando los primeros 25 de ${matches.length} resultados. Refina tu búsqueda para acotar.`;
      searchResultsList.appendChild(more);
    }
  }

  searchResultsList.addEventListener('click', (e) => {
    const btn = e.target.closest('.search-action-btn');
    if (!btn) return;
    const action = btn.getAttribute('data-action');

    if (action === 'star-search') {
      const idx = parseInt(btn.getAttribute('data-match-idx'), 10);
      const item = lastSearchMatches[idx];
      if (!item) return;
      playClickSound();

      const starredList = getStoredItems(STORAGE_KEY_STARRED);
      const qKey = getQuestionKey(item);
      const existing = starredList.findIndex(s => getQuestionKey(s) === qKey);

      if (existing !== -1) {
        starredList.splice(existing, 1);
        btn.classList.remove('is-starred');
        btn.textContent = '☆ Marcar';
        showToast('Pregunta desmarcada de favoritas');
      } else {
        starredList.push({
          topicId: item.topicId,
          topicTitle: item.topicTitle,
          q: item.q,
          options: [...item.options],
          a: item.a,
          info: item.info
        });
        btn.classList.add('is-starred');
        btn.textContent = '★ Marcada';
        showToast('Pregunta guardada en Marcadas');
      }
      setStoredItems(STORAGE_KEY_STARRED, starredList);
      updateMenuBadges();
    } else if (action === 'practice-search') {
      const topicId = btn.getAttribute('data-topic-id');
      if (topicId && TOPICS[topicId]) {
        playClickSound();
        clearSearch();
        openLengthConfigModal(topicId);
      }
    }
  });

  function highlightMatch(text, terms) {
    if (!text) return '';
    let escaped = escapeHtml(text);
    terms.forEach(term => {
      if (term.length < 2) return;
      const regex = new RegExp(`(${escapeRegex(term)})`, 'gi');
      escaped = escaped.replace(regex, '<mark>$1</mark>');
    });
    return escaped;
  }

  function clearSearch() {
    searchInput.value = '';
    searchResultsPanel.style.display = 'none';
    btnClearSearch.style.display = 'none';
    searchInput.focus();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function formatTechText(str) {
    if (!str) return '';
    let html = escapeHtml(str);
    const techPattern = /(\b(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?\b|\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b|\b0x[0-9A-Fa-f]+\b|\b802\.\d{1,2}[a-zA-Z0-9]*\b)/g;
    html = html.replace(techPattern, '<code class="tech-token">$1</code>');
    html = html.replace(/(^|[\s(])(\/\d{1,2}\b)/g, '$1<code class="tech-token">$2</code>');
    return html;
  }

  function animateNumber(el, target, suffix = '%', duration = 520) {
    if (!el) return;
    if (prefersReducedMotion || target === 0) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const startTime = performance.now();
    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(eased * target);
      el.textContent = `${currentVal}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  // ==========================================
  // CONFIGURACIÓN DE LONGITUD DE CUESTIONARIO
  // ==========================================

  function openLengthConfigModal(topicId, customPool = null, customTitle = '') {
    pendingConfigTopicId = topicId;
    pendingConfigTopicPool = customPool;
    pendingConfigTopicTitle = customTitle;
    const topic = TOPICS[topicId] || { title: topicId };
    modalConfigTopicTitle.textContent = customTitle || topic.title || topicId;

    const pool = customPool || (masterQuestionsByTopic[topicId] || []);
    const totalCount = pool.length || (TOPICS[topicId] ? TOPICS[topicId].expectedCount : 15);
    if (modalConfigTotalCount) modalConfigTotalCount.textContent = totalCount;

    // Reset format selector to quiz by default
    const formatRadios = document.querySelectorAll('input[name="study-format"]');
    if (formatRadios.length > 0) formatRadios[0].checked = true;

    modalLengthConfig.style.display = 'flex';
  }

  async function startConfiguredTopicQuiz() {
    modalLengthConfig.style.display = 'none';
    const topicId = pendingConfigTopicId;
    const topic = TOPICS[topicId];

    const selectedLength = document.querySelector('input[name="quiz-length"]:checked');
    const lengthChoice = selectedLength ? selectedLength.value : '15';
    const shouldShuffle = configShuffleCheckbox.checked;

    const selectedFormat = document.querySelector('input[name="study-format"]:checked');
    const studyFormat = selectedFormat ? selectedFormat.value : 'quiz';

    // Determine question pool
    let questions = pendingConfigTopicPool || masterQuestionsByTopic[topicId];

    if (!questions || questions.length === 0) {
      if (!topic) {
        showToast('No hay preguntas disponibles para este tema.');
        return;
      }
      try {
        const res = await fetch(topic.file);
        if (res.ok) {
          questions = await res.json();
          masterQuestionsByTopic[topicId] = questions;
          updateTopicCardCounters();
        } else {
          throw new Error('CORS o archivo no encontrado');
        }
      } catch (e) {
        showCorsFallback(topic.file, topic.title);
        return;
      }
    }

    let subset = [...questions];
    if (shouldShuffle) subset = shuffleArray(subset);

    if (lengthChoice === '15') subset = subset.slice(0, 15);
    else if (lengthChoice === '30') subset = subset.slice(0, 30);

    const title = topic ? topic.title : (pendingConfigTopicTitle || topicId);

    if (studyFormat === 'flashcards') {
      quizMode = 'flashcards';
      currentTopicId = topicId;
      currentTopicTitle = title;
      initializeFlashcardSession(subset, title, topicId);
    } else {
      quizMode = 'practice';
      currentTopicId = topicId;
      currentTopicTitle = title;
      initializePreparedQuiz(subset, title, shouldShuffle, topicId);
    }

    pendingConfigTopicPool = null;
    pendingConfigTopicTitle = '';
  }

  // ==========================================
  // MODO SIMULACRO INTEGRADOR
  // ==========================================

  function computeWeightedCounts(loadedKeys, targetCount) {
    const totalAvailable = loadedKeys.reduce((acc, k) => acc + masterQuestionsByTopic[k].length, 0);
    const counts = {};
    const remainders = [];
    let assigned = 0;

    loadedKeys.forEach((k) => {
      const exact = (masterQuestionsByTopic[k].length / totalAvailable) * targetCount;
      const base = Math.max(1, Math.floor(exact));
      counts[k] = Math.min(base, masterQuestionsByTopic[k].length);
      assigned += counts[k];
      remainders.push({ key: k, frac: exact - Math.floor(exact) });
    });

    remainders.sort((a, b) => b.frac - a.frac);
    let idx = 0;
    while (assigned < targetCount && remainders.length > 0) {
      const k = remainders[idx % remainders.length].key;
      if (counts[k] < masterQuestionsByTopic[k].length) {
        counts[k]++;
        assigned++;
      }
      idx++;
      if (idx > targetCount * 3) break;
    }
    return counts;
  }

  async function startSimulacroExam(preset = 'standard', parcial = 'all') {
    for (const key in TOPICS) {
      if (!masterQuestionsByTopic[key] || masterQuestionsByTopic[key].length === 0) {
        try {
          const res = await fetch(TOPICS[key].file);
          if (res.ok) {
            masterQuestionsByTopic[key] = await res.json();
          }
        } catch (e) {}
      }
    }

    const scopedKeys = Object.keys(TOPICS).filter(k => parcial === 'all' || String(TOPICS[k].parcial) === String(parcial));
    const loadedKeys = scopedKeys.filter(k => Array.isArray(masterQuestionsByTopic[k]) && masterQuestionsByTopic[k].length > 0);
    if (loadedKeys.length === 0) {
      await showAlertDialog({
        title: 'No hay temas cargados',
        message: 'No se encontraron bancos de preguntas disponibles para iniciar el Simulacro.'
      });
      return;
    }
    if (loadedKeys.length < scopedKeys.length) {
      showToast(`Simulacro con ${loadedKeys.length} de ${scopedKeys.length} temas disponibles.`);
    }

    const targetCount = (preset === 'express') ? 20 : 40;
    const durationSecs = (preset === 'express') ? 22 * 60 : 45 * 60;
    simulacroDurationSeconds = durationSecs;

    const countsByKey = {};
    if (preset === 'weighted') {
      Object.assign(countsByKey, computeWeightedCounts(loadedKeys, targetCount));
    } else {
      const perTopic = Math.floor(targetCount / loadedKeys.length);
      let remainder = targetCount % loadedKeys.length;
      loadedKeys.forEach((key) => {
        countsByKey[key] = perTopic + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder--;
      });
    }

    const mixedQuestions = [];
    loadedKeys.forEach((key) => {
      const count = countsByKey[key] || 0;
      const pool = shuffleArray(masterQuestionsByTopic[key]);
      const slice = pool.slice(0, count).map(q => ({
        ...q,
        topicId: key,
        topicTitle: TOPICS[key].title
      }));
      mixedQuestions.push(...slice);
    });

    const finalQuestions = shuffleArray(mixedQuestions).slice(0, targetCount);
    const scopeLabel = parcial === 'all' ? 'Global' : `Parcial ${parcial}`;
    const labelMap = {
      standard: `Simulacro ${scopeLabel} (40 preguntas mixtas)`,
      weighted: `Simulacro ${scopeLabel} ponderado (40 preguntas)`,
      express:  `Simulacro ${scopeLabel} Express (20 preguntas)`
    };
    const simTitle = labelMap[preset] || labelMap.standard;

    quizMode = 'simulacro';
    currentTopicId = 'simulacro';
    currentTopicTitle = simTitle;

    startTimer(durationSecs);
    initializePreparedQuiz(finalQuestions, simTitle, true, 'simulacro');
    showToast(`Simulacro iniciado: ${Math.round(durationSecs / 60)} minutos. ¡Éxitos!`);
  }

  function startTimer(seconds) {
    clearInterval(timerInterval);
    remainingSeconds = seconds;
    timerContainer.style.display = 'inline-flex';
    timerContainer.classList.remove('warning');
    updateTimerDisplay();

    timerInterval = setInterval(async () => {
      remainingSeconds--;
      updateTimerDisplay();
      if (remainingSeconds <= 300) timerContainer.classList.add('warning');
      if (remainingSeconds > 0 && remainingSeconds % 5 === 0) {
        saveActiveSession();
      }
      if (remainingSeconds <= 0) {
        clearInterval(timerInterval);
        finishSimulacro();
        await showAlertDialog({
          title: '¡Tiempo agotado!',
          message: 'Finalizó el tiempo del simulacro. Tus respuestas fueron enviadas y corregidas automáticamente.',
          buttonText: 'Ver resultados'
        });
      }
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerContainer.style.display = 'none';
  }

  function updateTimerDisplay() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  async function promptFinishSimulacro() {
    const answeredCount = activeQuestions.filter(q => q.userAnswer !== null).length;
    const pendingCount = activeQuestions.length - answeredCount;
    let msg = '¿Deseás finalizar el simulacro y obtener tu calificación?';
    if (pendingCount > 0) {
      msg = `Tenés ${pendingCount} pregunta${pendingCount === 1 ? '' : 's'} sin responder. ${msg}`;
    }
    const ok = await showConfirmDialog({
      title: 'Finalizar Simulacro',
      message: msg,
      confirmText: 'Finalizar y corregir'
    });
    if (ok) finishSimulacro();
  }

  function finishSimulacro() {
    stopTimer();
    activeQuestions.forEach(q => {
      q.isAnswered = true;
      q.isCorrect = (q.userAnswer === q.a);
      handleAnswerPersistence(q, q.isCorrect);
    });
    showSimulacroResultsView();
  }

  // ==========================================
  // MODOS DE REPASO: ERRORES Y FAVORITAS (⭐)
  // ==========================================

  function startRepasoErrors() {
    const failedList = getStoredItems(STORAGE_KEY_FAILED);
    if (!failedList || failedList.length === 0) {
      showToast('¡No tienes preguntas falladas pendientes por repasar! 🎉');
      return;
    }
    quizMode = 'practice';
    currentTopicId = 'errors';
    currentTopicTitle = `Repaso de Errores (${failedList.length} preguntas)`;
    initializePreparedQuiz(failedList, currentTopicTitle, true, 'errors');
    showToast('Repasando preguntas erróneas. Al responderlas bien saldrán de esta lista.');
  }

  function startRepasoStarred() {
    const starredList = getStoredItems(STORAGE_KEY_STARRED);
    if (!starredList || starredList.length === 0) {
      showToast('No tienes preguntas marcadas con estrella aún. Márcalas con ⭐ en cualquier test.');
      return;
    }
    quizMode = 'practice';
    currentTopicId = 'starred';
    currentTopicTitle = `Preguntas Marcadas ⭐ (${starredList.length} preguntas)`;
    initializePreparedQuiz(starredList, currentTopicTitle, true, 'starred');
  }

  // ==========================================
  // MODO SUPERVIVENCIA (SUDDEN DEATH)
  // ==========================================

  async function startSurvivalMode() {
    // Asegurar que todos los bancos estén cargados
    for (const key in TOPICS) {
      if (!masterQuestionsByTopic[key] || masterQuestionsByTopic[key].length === 0) {
        try {
          const res = await fetch(TOPICS[key].file);
          if (res.ok) masterQuestionsByTopic[key] = await res.json();
        } catch (e) {}
      }
    }

    // Construir pool infinito mezclado de todos los temas
    const all = [];
    for (const key in TOPICS) {
      const list = masterQuestionsByTopic[key] || [];
      list.forEach(q => all.push({ ...q, topicId: key, topicTitle: TOPICS[key].title }));
    }

    if (all.length === 0) {
      showToast('No hay preguntas disponibles para el modo supervivencia.');
      return;
    }

    survivalPool = shuffleArray(all);
    survivalQIndex = 0;
    survivalStreak = 0;
    survivalAnswered = false;
    survivalLastKillerQ = null;
    survivalKilledByTimeout = false;

    const best = parseInt(localStorage.getItem(STORAGE_KEY_SURVIVAL) || '0', 10);
    survivalBestStreak = best;

    quizMode = 'survival';
    currentTopicId = 'survival';
    currentTopicTitle = 'Modo Supervivencia';
    sessionStartTime = Date.now();
    sessionRecorded = false;

    showSurvivalQuizView();
    nextSurvivalQuestion();
  }

  function showSurvivalQuizView() {
    viewMenu.classList.remove('active');
    viewQuiz.classList.add('active');
    viewResults.classList.remove('active');
    viewGameover.classList.remove('active');
    btnHeaderMenu.style.display = 'inline-flex';

    // Configurar UI para survival
    survivalHud.style.display = 'block';
    btnShuffle.style.display = 'none';
    btnRestart.style.display = 'none';
    btnFormatToggle.style.display = 'none';
    btnFinishSimulacro.style.display = 'none';
    btnPrev.style.display = 'none';
    btnNext.style.display = 'none';

    // Ocultar stats panel
    document.querySelector('.stats-panel').style.display = 'none';
    document.querySelector('.jump-control').style.display = 'none';
    document.querySelector('.nav-right-actions').style.display = 'none';

    // Modo cuestionario clásico en survival (no flashcards)
    isFlashcardMode = false;
    flashcardContainer.style.display = 'none';
    questionContainer.style.display = 'flex';

    quizModeLabel.textContent = 'Supervivencia:';
    quizTopicTitle.textContent = '🔥 Sudden Death';

    updateSurvivalHUD();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function nextSurvivalQuestion() {
    if (survivalQIndex >= survivalPool.length) {
      // Pool agotado: reshufflear y continuar
      survivalPool = shuffleArray(survivalPool);
      survivalQIndex = 0;
    }

    survivalCurrentQ = survivalPool[survivalQIndex++];
    survivalAnswered = false;

    // Mezclar opciones
    const origCorrect = survivalCurrentQ.options[survivalCurrentQ.a];
    const opts = shuffleArray([...survivalCurrentQ.options]);
    survivalCurrentQ._shuffledOptions = opts;
    survivalCurrentQ._shuffledAnswer = opts.indexOf(origCorrect);
    survivalCurrentQ._userAnswer = null;

    renderSurvivalQuestion();
    startSurvivalTimer();
  }

  function renderSurvivalQuestion() {
    const q = survivalCurrentQ;
    if (!q) return;

    questionBadge.textContent = `Pregunta ${survivalQIndex}`;
    questionTopicPill.style.display = 'inline-block';
    questionTopicPill.textContent = q.topicTitle || 'Redes';
    questionStatusBadge.className = 'question-status-badge pending';
    questionStatusBadge.textContent = 'Pendiente';

    questionText.innerHTML = formatTechText(q.q);
    feedbackBox.style.display = 'none';

    optionsList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    q._shuffledOptions.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.setAttribute('data-index', optIdx);

      const letterBadge = document.createElement('span');
      letterBadge.className = 'option-prefix';
      letterBadge.textContent = letters[optIdx] || (optIdx + 1);

      const textSpan = document.createElement('span');
      textSpan.className = 'option-text';
      textSpan.innerHTML = formatTechText(optText);

      btn.appendChild(letterBadge);
      btn.appendChild(textSpan);

      btn.addEventListener('click', () => {
        if (survivalAnswered) return;
        handleSurvivalAnswer(optIdx);
      });

      optionsList.appendChild(btn);
    });

    updateStarButtonUI();
  }

  function handleSurvivalAnswer(chosenIdx) {
    if (survivalAnswered) return;
    survivalAnswered = true;
    clearInterval(survivalTimerInterval);

    const q = survivalCurrentQ;
    const isCorrect = (chosenIdx === q._shuffledAnswer);
    q._userAnswer = chosenIdx;

    if (isCorrect) {
      playCorrectSound();
      survivalStreak++;

      // +5 segundos bonus
      survivalTimeLeft = Math.min(survivalTimeLeft + 5, 30);
      showBonusBadge();
      updateSurvivalHUD();

      // Marcar visualmente
      optionsList.querySelectorAll('.option-btn').forEach((btn, i) => {
        btn.disabled = true;
        if (i === chosenIdx) btn.classList.add('state-correct');
        else btn.classList.add('dimmed');
      });
      questionStatusBadge.className = 'question-status-badge correct';
      questionStatusBadge.textContent = '✓ Correcta';

      // Auto-avanzar a la siguiente en 0.9s
      setTimeout(() => {
        nextSurvivalQuestion();
      }, 900);

    } else {
      playWrongSound();
      survivalLastKillerQ = {
        q: q.q,
        userAnswer: q._shuffledOptions[chosenIdx],
        correctAnswer: q._shuffledOptions[q._shuffledAnswer],
        info: q.info || 'Sin explicación.',
        byTimeout: false
      };

      // Marcar visualmente
      optionsList.querySelectorAll('.option-btn').forEach((btn, i) => {
        btn.disabled = true;
        if (i === chosenIdx) btn.classList.add('state-wrong');
        else if (i === q._shuffledAnswer) btn.classList.add('state-correct');
        else btn.classList.add('dimmed');
      });
      questionStatusBadge.className = 'question-status-badge wrong';
      questionStatusBadge.textContent = '✗ Incorrecta';

      // Guardar en lista de errores
      handleAnswerPersistence({
        topicId: q.topicId,
        topicTitle: q.topicTitle,
        q: q.q,
        options: q._shuffledOptions,
        a: q._shuffledAnswer,
        info: q.info
      }, false);

      setTimeout(() => {
        triggerSurvivalGameOver(false);
      }, 1200);
    }
  }

  function startSurvivalTimer() {
    clearInterval(survivalTimerInterval);
    survivalTimeLeft = 30.0;
    updateSurvivalTimerUI();

    survivalTimerInterval = setInterval(() => {
      survivalTimeLeft -= 0.1;

      if (survivalTimeLeft <= 5) {
        survivalTimerBadge.classList.add('urgent');
        survivalTimerBar.classList.add('danger');
        survivalTimerBar.classList.remove('warning');
        playUrgentTick();
      } else if (survivalTimeLeft <= 10) {
        survivalTimerBar.classList.add('warning');
        survivalTimerBar.classList.remove('danger');
        survivalTimerBadge.classList.remove('urgent');
      } else {
        survivalTimerBar.classList.remove('warning', 'danger');
        survivalTimerBadge.classList.remove('urgent');
      }

      updateSurvivalTimerUI();

      if (survivalTimeLeft <= 0) {
        clearInterval(survivalTimerInterval);
        survivalAnswered = true;
        survivalLastKillerQ = {
          q: survivalCurrentQ.q,
          userAnswer: null,
          correctAnswer: survivalCurrentQ._shuffledOptions[survivalCurrentQ._shuffledAnswer],
          info: survivalCurrentQ.info || 'Sin explicación.',
          byTimeout: true
        };

        // Guardar en errores
        handleAnswerPersistence({
          topicId: survivalCurrentQ.topicId,
          topicTitle: survivalCurrentQ.topicTitle,
          q: survivalCurrentQ.q,
          options: survivalCurrentQ._shuffledOptions,
          a: survivalCurrentQ._shuffledAnswer,
          info: survivalCurrentQ.info
        }, false);

        // Marcar todas como deshabilitadas
        optionsList.querySelectorAll('.option-btn').forEach((btn, i) => {
          btn.disabled = true;
          if (i === survivalCurrentQ._shuffledAnswer) btn.classList.add('state-correct');
          else btn.classList.add('dimmed');
        });

        setTimeout(() => {
          triggerSurvivalGameOver(true);
        }, 500);
      }
    }, 100);
  }

  function updateSurvivalTimerUI() {
    if (!survivalTimerDisplay || !survivalTimerBar) return;
    const t = Math.max(0, survivalTimeLeft);
    survivalTimerDisplay.textContent = `${t.toFixed(1)}s`;
    survivalTimerBar.style.width = `${(t / 30) * 100}%`;
  }

  function updateSurvivalHUD() {
    if (survivalStreakVal) survivalStreakVal.textContent = survivalStreak;
    if (survivalBestVal) survivalBestVal.textContent = `(Récord: ${survivalBestStreak})`;
  }

  function showBonusBadge() {
    if (!survivalBonusBadge) return;
    survivalBonusBadge.style.display = 'block';
    setTimeout(() => {
      survivalBonusBadge.style.display = 'none';
    }, 900);
  }

  function triggerSurvivalGameOver(byTimeout) {
    clearInterval(survivalTimerInterval);

    // Actualizar récord si corresponde
    const isNewRecord = survivalStreak > survivalBestStreak;
    if (isNewRecord) {
      survivalBestStreak = survivalStreak;
      localStorage.setItem(STORAGE_KEY_SURVIVAL, String(survivalStreak));
      updateSurvivalBestBadge();
    }

    if (!sessionRecorded) {
      sessionRecorded = true;
      recordAttemptHistory({
        mode: 'survival',
        topicId: 'survival',
        topicTitle: 'Modo Supervivencia',
        total: survivalStreak + 1,
        correct: survivalStreak,
        errors: 1,
        percentage: survivalStreak,
        grade: null,
        durationSeconds: sessionStartTime ? Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000)) : null
      });
    }

    // Mostrar pantalla Game Over
    showGameOverView(byTimeout, isNewRecord);
    playWrongSound();
  }

  function showGameOverView(byTimeout, isNewRecord) {
    viewMenu.classList.remove('active');
    viewQuiz.classList.remove('active');
    viewResults.classList.remove('active');
    viewGameover.classList.add('active');
    btnHeaderMenu.style.display = 'inline-flex';

    // Restaurar UI normal
    survivalHud.style.display = 'none';
    clearInterval(survivalTimerInterval);

    // Texto de razón
    gameoverReasonText.textContent = byTimeout
      ? '⏱️ Tiempo agotado. Tu racha se detuvo aquí.'
      : 'Respuesta incorrecta. Tu racha se detuvo aquí.';

    gameoverStreakNumber.textContent = survivalStreak;
    gameoverBestRecordNumber.textContent = survivalBestStreak;
    gameoverNewRecordBadge.style.display = isNewRecord ? 'block' : 'none';

    // Detalles de la pregunta que eliminó
    if (survivalLastKillerQ) {
      const kq = survivalLastKillerQ;
      gameoverQuestionText.innerHTML = formatTechText(kq.q);
      gameoverCauseBadge.textContent = byTimeout ? '⏱️ Tiempo agotado' : 'Respuesta incorrecta';

      if (kq.userAnswer) {
        gameoverUserAnsRow.style.display = 'flex';
        gameoverUserAnsText.innerHTML = formatTechText(kq.userAnswer);
      } else {
        gameoverUserAnsRow.style.display = 'none';
      }

      gameoverCorrectAnsText.innerHTML = formatTechText(kq.correctAnswer);
      gameoverInfoText.innerHTML = formatTechText(kq.info);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==========================================
  // MODO FLASHCARDS (LEITNER 3D)
  // ==========================================

  function getFlashcardRatingsSummary() {
    const summary = { easy: 0, medium: 0, hard: 0, rated: 0 };
    activeQuestions.forEach(q => {
      if (q.fcRating === 'easy') { summary.easy++; summary.rated++; }
      else if (q.fcRating === 'medium') { summary.medium++; summary.rated++; }
      else if (q.fcRating === 'hard') { summary.hard++; summary.rated++; }
    });
    return summary;
  }

  function initializeFlashcardSession(questionList, title, topicId) {
    isFlashcardMode = true;

    currentTopicTitle = title;
    quizTopicTitle.textContent = title;
    quizModeLabel.textContent = 'Flashcards:';

    activeQuestions = questionList.map((item, index) => {
      const origCorrectText = item.options[item.a];
      return {
        originalIndex: index,
        topicId: item.topicId || topicId,
        topicTitle: item.topicTitle || (TOPICS[item.topicId] ? TOPICS[item.topicId].title : ''),
        q: item.q,
        options: [...item.options],
        a: item.a,
        info: item.info || 'Sin explicación adicional.',
        correctText: origCorrectText,
        userAnswer: null,
        isAnswered: false,
        isCorrect: false,
        fcRating: null
      };
    });

    currentIndex = 0;
    flashcardIsFlipped = false;
    sessionStartTime = Date.now();
    sessionRecorded = false;

    configureQuizUIForFlashcardMode();
    showQuizView();
    buildJumpOptions();
    renderCurrentFlashcard();
    updateStats();
    saveActiveSession();
  }

  function configureQuizUIForFlashcardMode() {
    // Mostrar el contenedor de flashcards, ocultar el quiz clásico
    flashcardContainer.style.display = 'block';
    questionContainer.style.display = 'none';

    // Ajustar controles
    btnShuffle.style.display = 'inline-flex';
    btnRestart.style.display = 'inline-flex';
    btnFormatToggle.style.display = 'inline-flex';
    formatToggleIcon.innerHTML = ICON_QUIZ_SVG;
    formatToggleLabel.textContent = 'Cuestionario';
    btnFinishSimulacro.style.display = 'none';
    btnStarQuestion.style.display = 'inline-flex';

    // Ocultar stats irrelevantes en flashcard
    statBoxCorrect.style.display = 'none';
    statBoxErrors.style.display = 'none';
    statBoxRate.style.display = 'none';
    statBoxAnswered.style.display = 'none';

    // Mostrar nav
    btnPrev.style.display = 'inline-flex';
    btnNext.style.display = 'inline-flex';
    document.querySelector('.stats-panel').style.display = 'flex';
    document.querySelector('.jump-control').style.display = 'flex';
    document.querySelector('.nav-right-actions').style.display = 'flex';
    survivalHud.style.display = 'none';
  }

  function renderCurrentFlashcard() {
    if (!activeQuestions || activeQuestions.length === 0) return;
    const q = activeQuestions[currentIndex];

    flashcardIsFlipped = false;
    flashcardCard.classList.remove('is-flipped');

    // Front
    flashcardBadge.textContent = `Tarjeta ${currentIndex + 1} de ${activeQuestions.length}`;

    if (q.topicTitle && (currentTopicId === 'errors' || currentTopicId === 'starred')) {
      flashcardTopicPill.style.display = 'inline-block';
      flashcardTopicPill.textContent = q.topicTitle;
      flashcardBackTopicPill.style.display = 'inline-block';
      flashcardBackTopicPill.textContent = q.topicTitle;
    } else {
      flashcardTopicPill.style.display = 'none';
      flashcardBackTopicPill.style.display = 'none';
    }

    flashcardQuestionText.innerHTML = formatTechText(q.q);

    // Back
    flashcardCorrectText.innerHTML = formatTechText(q.correctText || q.options[q.a]);
    flashcardInfoText.innerHTML = formatTechText(q.info);

    // Update nav buttons
    btnPrev.disabled = (currentIndex === 0);
    if (currentIndex === activeQuestions.length - 1) {
      btnNext.innerHTML = `Finalizar <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
    } else {
      btnNext.innerHTML = `Siguiente <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
    }

    jumpSelect.value = currentIndex;
    updateStarButtonUI();
    updateStats();
  }

  function flipFlashcard() {
    flashcardIsFlipped = !flashcardIsFlipped;
    flashcardCard.classList.toggle('is-flipped', flashcardIsFlipped);
    playFlipSound();
  }

  function rateFlashcard(rating) {
    if (!activeQuestions || activeQuestions.length === 0) return;
    const q = activeQuestions[currentIndex];
    q.fcRating = rating;

    // Leitner: si es 'hard', agregar a lista de errores
    if (rating === 'hard') {
      handleAnswerPersistence({
        topicId: q.topicId || currentTopicId,
        topicTitle: q.topicTitle || currentTopicTitle,
        q: q.q,
        options: q.options,
        a: q.a,
        info: q.info
      }, false);
    } else if (rating === 'easy') {
      // Si está en la lista de errores y lo marcamos como fácil, sacarlo
      handleAnswerPersistence({
        topicId: q.topicId || currentTopicId,
        topicTitle: q.topicTitle || currentTopicTitle,
        q: q.q,
        options: q.options,
        a: q.a,
        info: q.info
      }, true);
    }

    buildJumpOptions();

    // Avanzar a la siguiente tarjeta
    if (currentIndex < activeQuestions.length - 1) {
      currentIndex++;
      renderCurrentFlashcard();
      saveActiveSession();
      showToast(rating === 'hard' ? 'Guardada en Errores para repasar' :
                rating === 'medium' ? 'Registrada como Dudosa' :
                '¡Dominada! Quitada de Errores si estaba');
    } else {
      // Sesión terminada
      showFlashcardResultsView();
    }
  }

  function showFlashcardResultsView() {
    clearActiveSession();
    // Usar pantalla de resultados normal pero con resumen Leitner
    viewMenu.classList.remove('active');
    viewQuiz.classList.remove('active');
    viewResults.classList.add('active');
    viewGameover.classList.remove('active');
    btnHeaderMenu.style.display = 'inline-flex';

    const total = activeQuestions.length;
    const summary = getFlashcardRatingsSummary();

    const fcPct = Math.round((summary.easy / Math.max(summary.rated, 1)) * 100);
    resultsTitle.textContent = '¡Sesión de Flashcards Completada!';
    resultsSubtitle.textContent = `Repasaste ${total} tarjeta${total !== 1 ? 's' : ''} con el Método Leitner`;
    animateNumber(resultsPercentage, fcPct, '%');
    resultsScoreLabel.textContent = 'Tarjetas dominadas';
    resultsGradeLabel.style.display = 'none';
    simulacroBreakdownContainer.style.display = 'none';
    btnResultsReview.style.display = 'none';
    if (btnResultsRetryErrors) btnResultsRetryErrors.style.display = 'none';

    if (!sessionRecorded) {
      sessionRecorded = true;
      recordAttemptHistory({
        mode: 'flashcards',
        topicId: currentTopicId,
        topicTitle: currentTopicTitle,
        total,
        correct: summary.easy,
        errors: summary.hard,
        percentage: fcPct,
        grade: null,
        durationSeconds: sessionStartTime ? Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000)) : null
      });
    }

    resultsTotal.textContent = total;
    resultsCorrect.textContent = summary.easy;
    resultsErrors.textContent = summary.hard;

    // Resumen Leitner
    if (flashcardResultsSummary) {
      flashcardResultsSummary.style.display = 'flex';
      if (fcResultsEasyCount)   fcResultsEasyCount.textContent   = summary.easy;
      if (fcResultsMediumCount) fcResultsMediumCount.textContent = summary.medium;
      if (fcResultsHardCount)   fcResultsHardCount.textContent   = summary.hard;
    }

    if (summary.easy / Math.max(summary.rated, 1) >= 0.8) triggerConfetti();

    updateMenuBadges();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleFlashcardMode() {
    if (quizMode === 'flashcards') {
      // Volver a modo cuestionario clásico con las mismas preguntas
      quizMode = 'practice';
      isFlashcardMode = false;
      flashcardContainer.style.display = 'none';
      questionContainer.style.display = 'flex';
      configureQuizUIForMode();
      formatToggleIcon.innerHTML = ICON_FLASHCARD_SVG;
      formatToggleLabel.textContent = 'Flashcards';
      buildJumpOptions();
      renderCurrentQuestion(null);
      updateStats();
      saveActiveSession();
      showToast('Modo Cuestionario activado');
    } else if (quizMode === 'practice') {
      // Pasar a flashcards con las mismas preguntas activas
      quizMode = 'flashcards';
      isFlashcardMode = true;
      configureQuizUIForFlashcardMode();
      quizModeLabel.textContent = 'Flashcards:';
      formatToggleIcon.innerHTML = ICON_QUIZ_SVG;
      formatToggleLabel.textContent = 'Cuestionario';
      buildJumpOptions();
      renderCurrentFlashcard();
      updateStats();
      saveActiveSession();
      showToast('Modo Flashcards 3D activado');
    }
  }

  // ==========================================
  // MODO ZEN / SIN DISTRACCIONES
  // ==========================================

  function applyZenMode(active, withToast = true) {
    isZenMode = active;
    if (active) {
      document.body.classList.add('zen-active');
      if (zenBtnLabel) zenBtnLabel.textContent = 'Salir Zen (Z)';
      btnZenToggle.classList.add('btn-zen-active');
      if (withToast) showToast('🧘 Modo Zen activado — foco total. Pulsa Z para salir.');
    } else {
      document.body.classList.remove('zen-active');
      if (zenBtnLabel) zenBtnLabel.textContent = 'Zen (Z)';
      btnZenToggle.classList.remove('btn-zen-active');
      if (withToast) showToast('Modo normal restaurado.');
    }
    localStorage.setItem(STORAGE_KEY_ZEN, active ? 'true' : 'false');
  }

  function toggleZenMode() {
    applyZenMode(!isZenMode);
  }

  // ==========================================
  // INICIALIZACIÓN Y RENDERIZADO DEL QUIZ
  // ==========================================

  function initializePreparedQuiz(questionList, title, shuffleOptions = true, topicId = 'general') {
    currentTopicTitle = title;
    quizTopicTitle.textContent = title;
    quizModeLabel.textContent = (quizMode === 'simulacro') ? 'Examen:' : 'Tema:';

    isFlashcardMode = false;
    flashcardContainer.style.display = 'none';
    questionContainer.style.display = 'flex';

    activeQuestions = questionList.map((item, index) => {
      const origCorrectText = item.options[item.a];
      let options = [...item.options];
      let correctIdx = item.a;

      if (shuffleOptions) {
        options = shuffleArray(options);
        correctIdx = options.indexOf(origCorrectText);
      }

      return {
        originalIndex: index,
        topicId: item.topicId || topicId,
        topicTitle: item.topicTitle || (TOPICS[item.topicId] ? TOPICS[item.topicId].title : ''),
        q: item.q,
        options: options,
        a: correctIdx,
        info: item.info || 'Sin explicación adicional.',
        correctText: origCorrectText,
        userAnswer: null,
        isAnswered: false,
        isCorrect: false
      };
    });

    currentIndex = 0;
    isTransitioning = false;
    sessionStartTime = Date.now();
    sessionRecorded = false;
    configureQuizUIForMode();
    showQuizView();
    renderCurrentQuestion(null);
    updateStats();
    buildJumpOptions();
    saveActiveSession();
  }

  function configureQuizUIForMode() {
    // Reset survival-specific UI
    survivalHud.style.display = 'none';
    quizModeLabel.textContent = (quizMode === 'simulacro') ? 'Examen:' : (quizMode === 'review' ? 'Revisión:' : 'Tema:');
    document.querySelector('.stats-panel').style.display = 'flex';
    document.querySelector('.jump-control').style.display = 'flex';
    document.querySelector('.nav-right-actions').style.display = 'flex';
    btnPrev.style.display = 'inline-flex';
    btnNext.style.display = 'inline-flex';
    btnRestart.style.display = 'inline-flex';
    btnStarQuestion.style.display = 'inline-flex';

    // Format toggle only in practice mode
    btnFormatToggle.style.display = quizMode === 'practice' ? 'inline-flex' : 'none';
    formatToggleIcon.innerHTML = ICON_FLASHCARD_SVG;
    formatToggleLabel.textContent = 'Flashcards';

    if (quizMode === 'simulacro') {
      btnShuffle.style.display = 'none';
      btnFinishSimulacro.style.display = 'inline-flex';
      statBoxCorrect.style.display = 'none';
      statBoxErrors.style.display = 'none';
      statBoxRate.style.display = 'none';
      statBoxAnswered.style.display = 'block';
    } else {
      btnShuffle.style.display = quizMode === 'review' ? 'none' : 'inline-flex';
      btnFinishSimulacro.style.display = 'none';
      statBoxCorrect.style.display = 'block';
      statBoxErrors.style.display = 'block';
      statBoxRate.style.display = 'block';
      statBoxAnswered.style.display = 'none';
    }
  }

  function renderCurrentQuestion(direction = null) {
    if (!activeQuestions || activeQuestions.length === 0) return;

    if (direction && questionContainer && !isTransitioning) {
      isTransitioning = true;
      const outClass = (direction === 'next') ? 'slide-out-left' : 'slide-out-right';
      const inClass  = (direction === 'next') ? 'slide-in-right' : 'slide-in-left';

      questionContainer.classList.add(outClass);

      setTimeout(() => {
        populateQuestionDOM();
        questionContainer.classList.remove(outClass);
        questionContainer.classList.add(inClass);

        setTimeout(() => {
          questionContainer.classList.remove(inClass);
          isTransitioning = false;
        }, 220);
      }, 100);
    } else {
      populateQuestionDOM();
    }
  }

  function populateQuestionDOM() {
    const qData  = activeQuestions[currentIndex];
    const totalQ = activeQuestions.length;

    questionBadge.textContent = `Pregunta ${currentIndex + 1} de ${totalQ}`;
    if (qData.topicTitle && (quizMode === 'simulacro' || currentTopicId === 'errors' || currentTopicId === 'starred')) {
      questionTopicPill.style.display = 'inline-block';
      questionTopicPill.textContent = qData.topicTitle;
    } else {
      questionTopicPill.style.display = 'none';
    }

    questionText.innerHTML = formatTechText(qData.q);
    updateStarButtonUI();

    if (quizMode === 'simulacro') {
      feedbackBox.style.display = 'none';
      if (qData.userAnswer !== null) {
        questionStatusBadge.className = 'question-status-badge answered-simulacro';
        questionStatusBadge.textContent = 'Respondida';
      } else {
        questionStatusBadge.className = 'question-status-badge pending';
        questionStatusBadge.textContent = 'Pendiente';
      }
    } else {
      if (!qData.isAnswered && quizMode !== 'review') {
        questionStatusBadge.className = 'question-status-badge pending';
        questionStatusBadge.textContent = 'Pendiente';
        feedbackBox.style.display = 'none';
      } else if (!qData.isAnswered && quizMode === 'review') {
        questionStatusBadge.className = 'question-status-badge pending';
        questionStatusBadge.textContent = 'Sin responder';
        renderFeedback(false, qData.info);
      } else if (qData.isCorrect) {
        questionStatusBadge.className = 'question-status-badge correct';
        questionStatusBadge.textContent = '✓ Correcta';
        renderFeedback(true, qData.info);
      } else {
        questionStatusBadge.className = 'question-status-badge wrong';
        questionStatusBadge.textContent = '✗ Incorrecta';
        renderFeedback(false, qData.info);
      }
    }

    optionsList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    qData.options.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.setAttribute('data-index', optIdx);

      const letterBadge = document.createElement('span');
      letterBadge.className = 'option-prefix';
      letterBadge.textContent = letters[optIdx] || (optIdx + 1);

      const textSpan = document.createElement('span');
      textSpan.className = 'option-text';
      textSpan.innerHTML = formatTechText(optText);

      btn.appendChild(letterBadge);
      btn.appendChild(textSpan);

      if (quizMode === 'simulacro') {
        if (qData.userAnswer === optIdx) {
          btn.classList.add('simulacro-selected');
        }
        btn.addEventListener('click', () => {
          playClickSound();
          handleSelectOptionSimulacro(optIdx);
        });
      } else {
        if (qData.isAnswered || quizMode === 'review') {
          btn.disabled = true;
          if (optIdx === qData.a) {
            btn.classList.add('state-correct');
            btn.appendChild(createIconCheck());
          } else if (optIdx === qData.userAnswer && !qData.isCorrect) {
            btn.classList.add('state-wrong');
            btn.appendChild(createIconCross());
          } else {
            btn.classList.add('dimmed');
          }
        } else {
          btn.addEventListener('click', () => {
            handleSelectOptionPractice(optIdx);
          });
        }
      }

      optionsList.appendChild(btn);
    });

    btnPrev.disabled = (currentIndex === 0);
    if (currentIndex === totalQ - 1) {
      if (quizMode === 'simulacro') {
        btnNext.innerHTML = `Revisar / Enviar <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
      } else {
        btnNext.innerHTML = `Finalizar <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
      }
    } else {
      btnNext.innerHTML = `Siguiente <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
    }

    jumpSelect.value = currentIndex;
  }

  function handleSelectOptionPractice(chosenIndex) {
    const qData = activeQuestions[currentIndex];
    if (qData.isAnswered) return;

    qData.userAnswer = chosenIndex;
    qData.isAnswered = true;
    qData.isCorrect = (chosenIndex === qData.a);

    if (qData.isCorrect) {
      playCorrectSound();
    } else {
      playWrongSound();
    }

    handleAnswerPersistence(qData, qData.isCorrect);
    populateQuestionDOM();
    updateStats();
    buildJumpOptions();
    saveActiveSession();
  }

  function handleSelectOptionSimulacro(chosenIndex) {
    const qData = activeQuestions[currentIndex];
    qData.userAnswer = chosenIndex;
    populateQuestionDOM();
    updateStats();
    buildJumpOptions();
    saveActiveSession();
  }

  function renderFeedback(isCorrect, infoText) {
    feedbackBox.style.display = 'flex';
    if (isCorrect) {
      feedbackBox.className = 'feedback-box is-correct';
      feedbackIcon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
      feedbackTitle.textContent = '¡Correcto!';
    } else {
      feedbackBox.className = 'feedback-box is-wrong';
      feedbackIcon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
      feedbackTitle.textContent = 'Respuesta Incorrecta';
    }
    feedbackContent.innerHTML = formatTechText(infoText);
  }

  function updateStats() {
    const total = activeQuestions.length;
    let corrects = 0;
    let errors = 0;
    let answered = 0;

    activeQuestions.forEach(q => {
      if (quizMode === 'simulacro') {
        if (q.userAnswer !== null) answered++;
      } else if (quizMode === 'flashcards') {
        if (q.fcRating !== null) answered++;
      } else {
        if (q.isAnswered) {
          answered++;
          if (q.isCorrect) corrects++;
          else errors++;
        }
      }
    });

    statCurrent.textContent = currentIndex + 1;
    statTotal.textContent = total;

    if (quizMode === 'simulacro') {
      statAnswered.textContent = `${answered} / ${total}`;
    } else if (quizMode === 'flashcards') {
      // show answered count in the "correct" box repurposed
      statBoxCorrect.style.display = 'none';
      statBoxErrors.style.display = 'none';
      statBoxRate.style.display = 'none';
    } else {
      statCorrect.textContent = corrects;
      statErrors.textContent = errors;
      const rate = answered > 0 ? Math.round((corrects / answered) * 100) : 0;
      statPrecision.textContent = `${rate}%`;
    }

    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
    progressBarFill.style.width = `${pct}%`;
  }

  function buildJumpOptions() {
    jumpSelect.innerHTML = '';
    activeQuestions.forEach((q, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      let mark = '⏳';

      if (quizMode === 'simulacro') {
        mark = (q.userAnswer !== null) ? '📝' : '⏳';
      } else if (quizMode === 'flashcards') {
        mark = q.fcRating ? (q.fcRating === 'easy' ? '🟢' : q.fcRating === 'medium' ? '🟡' : '🔴') : '⏳';
      } else if (q.isAnswered) {
        mark = q.isCorrect ? '✓' : '✗';
      }

      opt.textContent = `${idx + 1}. [${mark}] ${q.q.substring(0, 36)}...`;
      jumpSelect.appendChild(opt);
    });
    jumpSelect.value = currentIndex;
  }

  // ==========================================
  // NAVEGACIÓN Y ACCIONES DEL QUIZ
  // ==========================================

  function goToPrevQuestion() {
    if (isTransitioning) return;
    if (currentIndex > 0) {
      currentIndex--;
      if (quizMode === 'flashcards') {
        renderCurrentFlashcard();
      } else {
        renderCurrentQuestion('prev');
      }
      saveActiveSession();
    }
  }

  function handleNextButtonClick() {
    if (isTransitioning) return;
    if (currentIndex < activeQuestions.length - 1) {
      currentIndex++;
      if (quizMode === 'flashcards') {
        renderCurrentFlashcard();
      } else {
        renderCurrentQuestion('next');
      }
      saveActiveSession();
    } else {
      if (quizMode === 'simulacro') {
        promptFinishSimulacro();
      } else if (quizMode === 'flashcards') {
        showFlashcardResultsView();
      } else if (quizMode === 'review' && reviewSourceMode === 'simulacro') {
        showSimulacroResultsView();
      } else {
        showPracticeResultsView();
      }
    }
  }

  async function confirmExitToMenu() {
    if (quizMode === 'simulacro') {
      const ok = await showConfirmDialog({
        title: 'Salir del Simulacro',
        message: '¿Estás seguro de salir del simulacro? Se perderá el intento en curso.',
        confirmText: 'Salir al menú',
        danger: true
      });
      if (!ok) return;
      stopTimer();
      clearActiveSession();
    } else if (quizMode === 'practice' || quizMode === 'flashcards') {
      saveActiveSession();
    }
    if (quizMode === 'survival') {
      clearInterval(survivalTimerInterval);
    }
    // Exit zen if active
    if (isZenMode) applyZenMode(false, false);
    showMenuView();
  }

  function shuffleCurrentQuiz() {
    if (!activeQuestions || activeQuestions.length === 0) return;

    if (quizMode === 'flashcards') {
      activeQuestions = shuffleArray(activeQuestions);
      currentIndex = 0;
      buildJumpOptions();
      renderCurrentFlashcard();
      updateStats();
      showToast('Tarjetas mezcladas 🎴');
      return;
    }

    const shuffledQ = shuffleArray(activeQuestions);
    activeQuestions = shuffledQ.map(item => {
      const originalCorrect = item.options[item.a];
      const newOpts = shuffleArray(item.options);
      const newA = newOpts.indexOf(originalCorrect);
      return {
        ...item,
        options: newOpts,
        a: newA,
        userAnswer: null,
        isAnswered: false,
        isCorrect: false
      };
    });

    currentIndex = 0;
    isTransitioning = false;
    sessionStartTime = Date.now();
    sessionRecorded = false;
    renderCurrentQuestion(null);
    updateStats();
    buildJumpOptions();
    saveActiveSession();
    showToast('Preguntas y opciones mezcladas');
  }

  function resetCurrentQuiz() {
    if (quizMode === 'flashcards') {
      activeQuestions.forEach(q => { q.fcRating = null; });
      currentIndex = 0;
      sessionStartTime = Date.now();
      sessionRecorded = false;
      buildJumpOptions();
      renderCurrentFlashcard();
      updateStats();
      saveActiveSession();
      showToast('Sesión de flashcards reiniciada');
      return;
    }

    activeQuestions.forEach(q => {
      q.userAnswer = null;
      q.isAnswered = false;
      q.isCorrect = false;
    });

    currentIndex = 0;
    isTransitioning = false;
    sessionStartTime = Date.now();
    sessionRecorded = false;
    if (quizMode === 'review') quizMode = 'practice';
    configureQuizUIForMode();
    renderCurrentQuestion(null);
    updateStats();
    buildJumpOptions();
    showQuizView();
    saveActiveSession();
    showToast('Cuestionario reiniciado');
  }

  // ==========================================
  // PANTALLAS DE RESULTADOS
  // ==========================================

  function showPracticeResultsView() {
    clearActiveSession();
    showResultsCommon();

    const total = activeQuestions.length;
    let corrects = 0;
    let errors = 0;

    activeQuestions.forEach(q => {
      if (q.isAnswered && q.isCorrect) corrects++;
      else if (q.isAnswered) errors++;
    });

    const percentage = total > 0 ? Math.round((corrects / total) * 100) : 0;
    animateNumber(resultsPercentage, percentage, '%');
    resultsScoreLabel.textContent = 'Efectividad';
    resultsGradeLabel.style.display = 'none';
    simulacroBreakdownContainer.style.display = 'none';
    btnResultsReview.style.display = 'inline-flex';
    if (btnResultsRetryErrors) {
      if (errors > 0) {
        btnResultsRetryErrors.style.display = 'inline-flex';
        btnRetryErrorsLabel.textContent = `Repasar las ${errors} fallada${errors === 1 ? '' : 's'}`;
      } else {
        btnResultsRetryErrors.style.display = 'none';
      }
    }
    if (flashcardResultsSummary) flashcardResultsSummary.style.display = 'none';

    resultsTotal.textContent = total;
    resultsCorrect.textContent = corrects;
    resultsErrors.textContent = errors;

    resultsTitle.textContent = '¡Cuestionario Completado!';
    if (percentage >= 80) {
      resultsSubtitle.textContent = `¡Excelente preparación en ${currentTopicTitle}!`;
      if (percentage >= 85) triggerConfetti();
    } else if (percentage >= 60) {
      resultsSubtitle.textContent = `¡Buen intento! Te sugerimos repasar los conceptos fallados.`;
    } else {
      resultsSubtitle.textContent = `Sigue practicando para afianzar los conceptos clave de este tema.`;
    }

    if (!sessionRecorded && quizMode !== 'review') {
      sessionRecorded = true;
      recordAttemptHistory({
        mode: 'practice',
        topicId: currentTopicId,
        topicTitle: currentTopicTitle,
        total,
        correct: corrects,
        errors,
        percentage,
        grade: null,
        durationSeconds: sessionStartTime ? Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000)) : null
      });
    }

    saveBestScoreForTopic(currentTopicId, percentage);
  }

  function showSimulacroResultsView() {
    clearActiveSession();
    showResultsCommon();

    const total = activeQuestions.length;
    let corrects = 0;
    let errors = 0;
    const breakdown = {};

    for (const key in TOPICS) {
      breakdown[key] = { title: TOPICS[key].title, total: 0, correct: 0 };
    }

    activeQuestions.forEach(q => {
      const tid = q.topicId || 'general';
      if (!breakdown[tid]) breakdown[tid] = { title: q.topicTitle || tid, total: 0, correct: 0 };
      breakdown[tid].total++;

      if (q.isCorrect) {
        corrects++;
        breakdown[tid].correct++;
      } else {
        errors++;
      }
    });

    const gradeNum = total > 0 ? (corrects / total) * 10 : 0;
    const grade = gradeNum.toFixed(1);
    const percentage = total > 0 ? Math.round((corrects / total) * 100) : 0;

    resultsTitle.textContent = `Resultado: ${currentTopicTitle}`;
    animateNumber(resultsPercentage, percentage, '%');
    resultsScoreLabel.textContent = 'Porcentaje Global';
    resultsGradeLabel.style.display = 'block';
    resultsGradeLabel.textContent = `Nota: ${grade} / 10`;

    resultsTotal.textContent = total;
    resultsCorrect.textContent = corrects;
    resultsErrors.textContent = errors;
    if (flashcardResultsSummary) flashcardResultsSummary.style.display = 'none';

    if (gradeNum >= 7.0) {
      resultsSubtitle.textContent = `¡Aprobado con distinción! Tienes una base muy sólida para el parcial seleccionado.`;
      triggerConfetti();
    } else if (gradeNum >= 4.0) {
      resultsSubtitle.textContent = `¡Aprobado! Refuerza las unidades con menor porcentaje para asegurar tu nota.`;
    } else {
      resultsSubtitle.textContent = `No alcanzaste el puntaje de aprobación (4/10). Revisa las explicaciones de tus errores.`;
    }

    simulacroBreakdownContainer.style.display = 'block';
    btnResultsReview.style.display = 'inline-flex';
    if (btnResultsRetryErrors) {
      if (errors > 0) {
        btnResultsRetryErrors.style.display = 'inline-flex';
        btnRetryErrorsLabel.textContent = `Repasar las ${errors} fallada${errors === 1 ? '' : 's'}`;
      } else {
        btnResultsRetryErrors.style.display = 'none';
      }
    }

    if (!sessionRecorded) {
      sessionRecorded = true;
      const elapsed = simulacroDurationSeconds - Math.max(0, remainingSeconds);
      recordAttemptHistory({
        mode: 'simulacro',
        topicId: 'simulacro',
        topicTitle: currentTopicTitle,
        total,
        correct: corrects,
        errors,
        percentage,
        grade: parseFloat(grade),
        durationSeconds: Math.max(1, elapsed)
      });
    }

    renderBreakdownGrid(breakdown);
  }

  function startRetrySessionErrors() {
    const failed = activeQuestions.filter(q => !q.isCorrect);
    if (failed.length === 0) {
      showToast('¡No tuviste errores en esta sesión!');
      return;
    }
    const cleanSubset = failed.map(q => ({
      topicId: q.topicId,
      topicTitle: q.topicTitle,
      q: q.q,
      options: [...q.options],
      a: q.a,
      info: q.info
    }));
    quizMode = 'practice';
    currentTopicId = 'errors';
    const title = `Errores de la sesión (${cleanSubset.length})`;
    initializePreparedQuiz(cleanSubset, title, true, 'errors');
    showToast(`Repasando las ${cleanSubset.length} preguntas falladas de tu intento`);
  }

  function renderBreakdownGrid(breakdown) {
    simulacroBreakdownList.innerHTML = '';

    for (const key in breakdown) {
      const item = breakdown[key];
      if (item.total === 0) continue;
      const pct = Math.round((item.correct / item.total) * 100);
      const isLow = pct < 60;

      const row = document.createElement('div');
      row.className = 'breakdown-row';
      row.innerHTML = `
        <div class="breakdown-labels">
          <span class="breakdown-topic-name">${escapeHtml(item.title)}</span>
          <span class="breakdown-topic-stat">${item.correct}/${item.total} aciertos (${pct}%)</span>
        </div>
        <div class="breakdown-bar-track">
          <div class="breakdown-bar-fill ${isLow ? 'low' : ''}" style="width: ${pct}%"></div>
        </div>
      `;
      simulacroBreakdownList.appendChild(row);
    }
  }

  function startReviewMode() {
    reviewSourceMode = (currentTopicId === 'simulacro') ? 'simulacro' : 'practice';
    quizMode = 'review';
    currentIndex = 0;
    isTransitioning = false;
    configureQuizUIForMode();
    showQuizView();
    renderCurrentQuestion(null);
    updateStats();
    buildJumpOptions();
    showToast('Modo revisión: revisando respuestas y explicaciones.');
  }

  function showResultsCommon() {
    viewMenu.classList.remove('active');
    viewQuiz.classList.remove('active');
    viewResults.classList.add('active');
    viewGameover.classList.remove('active');
    btnHeaderMenu.style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showMenuView() {
    stopTimer();
    clearInterval(survivalTimerInterval);
    viewMenu.classList.add('active');
    viewQuiz.classList.remove('active');
    viewResults.classList.remove('active');
    viewGameover.classList.remove('active');
    btnHeaderMenu.style.display = 'none';

    // Reset survival UI
    survivalHud.style.display = 'none';

    // Restore quiz nav
    document.querySelector('.stats-panel').style.display = 'flex';
    document.querySelector('.jump-control').style.display = 'flex';
    document.querySelector('.nav-right-actions').style.display = 'flex';
    btnPrev.style.display = 'inline-flex';
    btnNext.style.display = 'inline-flex';
    btnRestart.style.display = 'inline-flex';

    updateMenuBadges();
    updateTopicBestScoresUI();
    updateTopicCardCounters();
    updateHistoryBadge();
    renderResumeBanner();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showQuizView() {
    viewMenu.classList.remove('active');
    viewQuiz.classList.add('active');
    viewResults.classList.remove('active');
    viewGameover.classList.remove('active');
    btnHeaderMenu.style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==========================================
  // GESTOS TÁCTILES (SWIPE EN MÓVIL)
  // ==========================================
  if (questionCardWrapper) {
    let touchStartX = 0;
    let touchStartY = 0;
    questionCardWrapper.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    questionCardWrapper.addEventListener('touchend', (e) => {
      if (!viewQuiz.classList.contains('active') || quizMode === 'survival' || isTransitioning) return;
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dy) < 45) {
        if (dx < 0 && currentIndex < activeQuestions.length - 1) {
          handleNextButtonClick();
        } else if (dx > 0 && currentIndex > 0) {
          goToPrevQuestion();
        }
      }
    }, { passive: true });
  }

  // ==========================================
  // ATAJOS DE TECLADO
  // ==========================================

  function handleKeyboardShortcuts(e) {
    // Diálogo de confirmación / alerta abierto
    if (appDialogModal && appDialogModal.style.display === 'flex') {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAppDialog(false);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        closeAppDialog(true);
      }
      return;
    }

    // Modales abiertos: solo Escape
    if (
      modalLengthConfig.style.display === 'flex' ||
      corsModal.style.display === 'flex' ||
      (questionMapModal && questionMapModal.style.display === 'flex') ||
      (historyModal && historyModal.style.display === 'flex') ||
      (simulacroConfigModal && simulacroConfigModal.style.display === 'flex')
    ) {
      if (e.key === 'Escape') {
        modalLengthConfig.style.display = 'none';
        corsModal.style.display = 'none';
        if (questionMapModal) questionMapModal.style.display = 'none';
        if (historyModal) historyModal.style.display = 'none';
        if (simulacroConfigModal) simulacroConfigModal.style.display = 'none';
      }
      return;
    }

    // Input de búsqueda o cualquier campo editable activo
    const activeEl = document.activeElement;
    if (activeEl === searchInput) {
      if (e.key === 'Escape') {
        clearSearch();
        searchInput.blur();
      }
      return;
    }
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT' || activeEl.isContentEditable)) {
      return;
    }

    // Globales (siempre activos)
    if (e.key === 'u' || e.key === 'U') {
      toggleSoundSetting();
      return;
    }

    // Dentro de la vista quiz
    if (viewQuiz.classList.contains('active')) {

      // Zen Mode
      if (e.key === 'z' || e.key === 'Z') {
        toggleZenMode();
        return;
      }

      // Mapa de preguntas (G)
      if ((e.key === 'g' || e.key === 'G') && quizMode !== 'survival') {
        playClickSound();
        openQuestionMapModal();
        return;
      }

      // Escape sale del modo Zen o del quiz
      if (e.key === 'Escape') {
        if (isZenMode) {
          applyZenMode(false);
        } else {
          playClickSound();
          confirmExitToMenu();
        }
        return;
      }

      // Survival mode: solo numérico/letra para responder
      if (quizMode === 'survival') {
        const num = parseInt(e.key, 10);
        if (!isNaN(num) && num >= 1 && num <= 6) {
          if (!survivalAnswered) handleSurvivalAnswer(num - 1);
          return;
        }
        const lk = e.key.toUpperCase();
        const lMap = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4 };
        if (lMap.hasOwnProperty(lk)) {
          if (!survivalAnswered) handleSurvivalAnswer(lMap[lk]);
          return;
        }
        return;
      }

      // Flashcard mode
      if (quizMode === 'flashcards') {
        if (e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          flipFlashcard();
          return;
        }
        if (flashcardIsFlipped) {
          if (e.key === '1') { rateFlashcard('hard'); return; }
          if (e.key === '2') { rateFlashcard('medium'); return; }
          if (e.key === '3') { rateFlashcard('easy'); return; }
        }
        if (e.key === 'ArrowRight' || e.key === 'Enter') {
          playClickSound();
          handleNextButtonClick();
          return;
        }
        if (e.key === 'ArrowLeft') {
          playClickSound();
          goToPrevQuestion();
          return;
        }
        if (e.key === 's' || e.key === 'S' || e.key === '*') {
          playClickSound();
          toggleCurrentQuestionStar();
          return;
        }
        if (e.key === 'f' || e.key === 'F') {
          playClickSound();
          toggleFlashcardMode();
          return;
        }
        return;
      }

      // Modo práctica / simulacro / revisión
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= 6) {
        selectOptionByIndex(num - 1);
        return;
      }

      const letterKey = e.key.toUpperCase();
      const letterMap = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4 };
      if (letterMap.hasOwnProperty(letterKey)) {
        selectOptionByIndex(letterMap[letterKey]);
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        playClickSound();
        handleNextButtonClick();
      } else if (e.key === 'ArrowLeft') {
        playClickSound();
        goToPrevQuestion();
      } else if (e.key === 's' || e.key === 'S' || e.key === '*') {
        playClickSound();
        toggleCurrentQuestionStar();
      } else if (e.key === 'm' || e.key === 'M') {
        if (quizMode !== 'simulacro' && quizMode !== 'review') {
          playClickSound();
          shuffleCurrentQuiz();
        }
      } else if (e.key === 'f' || e.key === 'F') {
        if (quizMode === 'practice') {
          playClickSound();
          toggleFlashcardMode();
        }
      }
    }
  }

  function selectOptionByIndex(optIdx) {
    const qData = activeQuestions[currentIndex];
    if (!qData || optIdx >= qData.options.length || quizMode === 'review') return;

    if (quizMode === 'simulacro') {
      playClickSound();
      handleSelectOptionSimulacro(optIdx);
    } else if (!qData.isAnswered) {
      handleSelectOptionPractice(optIdx);
    }
  }

  // ==========================================
  // UTILIDADES
  // ==========================================

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function createIconCheck() {
    const span = document.createElement('span');
    span.className = 'option-status-icon';
    span.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    return span;
  }

  function createIconCross() {
    const span = document.createElement('span');
    span.className = 'option-status-icon';
    span.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    return span;
  }

  // ==========================================
  // FASE 3: PERSISTENCIA DE SESIÓN, MAPA DE PREGUNTAS E HISTORIAL
  // ==========================================

  function saveActiveSession() {
    if (!['practice', 'simulacro', 'flashcards'].includes(quizMode)) return;
    if (!activeQuestions || activeQuestions.length === 0) return;
    if (!viewQuiz.classList.contains('active')) return;
    try {
      const payload = {
        quizMode,
        currentTopicId,
        currentTopicTitle,
        currentIndex,
        remainingSeconds,
        simulacroDurationSeconds,
        isFlashcardMode,
        sessionStartTime,
        activeQuestions,
        savedAt: Date.now()
      };
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(payload));
    } catch (e) {}
  }

  function clearActiveSession() {
    try {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    } catch (e) {}
    renderResumeBanner();
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'hace unos segundos';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `hace ${hours} h`;
    const days = Math.floor(hours / 24);
    return `hace ${days} día${days === 1 ? '' : 's'}`;
  }

  function renderResumeBanner() {
    if (!resumeSessionBanner) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!raw) {
        resumeSessionBanner.style.display = 'none';
        return;
      }
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.activeQuestions) || data.activeQuestions.length === 0) {
        resumeSessionBanner.style.display = 'none';
        return;
      }
      const total = data.activeQuestions.length;
      const pos = Math.min((data.currentIndex || 0) + 1, total);
      resumeSessionTitle.textContent = data.currentTopicTitle || 'Cuestionario en curso';
      resumeSessionMeta.textContent = `Pregunta ${pos} de ${total} • Guardada ${formatRelativeTime(data.savedAt || Date.now())}`;
      resumeSessionBanner.style.display = 'flex';
    } catch (e) {
      resumeSessionBanner.style.display = 'none';
    }
  }

  function resumeSavedSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.activeQuestions) || data.activeQuestions.length === 0) return;

      quizMode = data.quizMode || 'practice';
      currentTopicId = data.currentTopicId || 'general';
      currentTopicTitle = data.currentTopicTitle || 'Cuestionario';
      activeQuestions = data.activeQuestions;
      currentIndex = Math.max(0, Math.min(data.currentIndex || 0, activeQuestions.length - 1));
      isFlashcardMode = (quizMode === 'flashcards');
      sessionStartTime = data.sessionStartTime || Date.now();
      sessionRecorded = false;
      isTransitioning = false;

      quizTopicTitle.textContent = currentTopicTitle;

      if (quizMode === 'simulacro') {
        simulacroDurationSeconds = data.simulacroDurationSeconds || 45 * 60;
        const secsLeft = Math.max(10, data.remainingSeconds || simulacroDurationSeconds);
        startTimer(secsLeft);
      } else {
        stopTimer();
      }

      if (quizMode === 'flashcards') {
        configureQuizUIForFlashcardMode();
        quizModeLabel.textContent = 'Flashcards:';
        showQuizView();
        buildJumpOptions();
        renderCurrentFlashcard();
        updateStats();
      } else {
        flashcardContainer.style.display = 'none';
        questionContainer.style.display = 'flex';
        configureQuizUIForMode();
        showQuizView();
        renderCurrentQuestion(null);
        updateStats();
        buildJumpOptions();
      }
      showToast('Sesión reanudada');
    } catch (e) {
      clearActiveSession();
      showToast('No se pudo restaurar la sesión anterior');
    }
  }

  function openQuestionMapModal() {
    if (!questionMapModal || !questionMapGrid || !activeQuestions.length) return;
    const starredSet = new Set(getStoredItems(STORAGE_KEY_STARRED).map(getQuestionKey));

    questionMapTitle.textContent = `Mapa de Preguntas (${activeQuestions.length})`;
    questionMapSubtitle.textContent = currentTopicTitle || 'Tocá un número para saltar directamente';
    questionMapGrid.innerHTML = '';

    activeQuestions.forEach((q, idx) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'map-cell';
      cell.textContent = idx + 1;

      if (idx === currentIndex) cell.classList.add('is-current');

      if (quizMode === 'simulacro') {
        if (q.userAnswer !== null) cell.classList.add('is-answered');
      } else if (quizMode === 'flashcards') {
        if (q.fcRating === 'easy') cell.classList.add('is-correct');
        else if (q.fcRating === 'medium') cell.classList.add('is-medium');
        else if (q.fcRating === 'hard') cell.classList.add('is-wrong');
      } else {
        if (q.isAnswered) {
          cell.classList.add(q.isCorrect ? 'is-correct' : 'is-wrong');
        }
      }

      if (starredSet.has(getQuestionKey(q))) {
        cell.classList.add('is-starred');
      }

      cell.addEventListener('click', () => {
        if (isTransitioning) return;
        playClickSound();
        const dir = idx > currentIndex ? 'next' : 'prev';
        currentIndex = idx;
        questionMapModal.style.display = 'none';
        if (quizMode === 'flashcards') {
          renderCurrentFlashcard();
        } else {
          renderCurrentQuestion(dir);
        }
        saveActiveSession();
      });

      questionMapGrid.appendChild(cell);
    });

    questionMapModal.style.display = 'flex';
  }

  function getHistoryItems() {
    return getStoredItems(STORAGE_KEY_HISTORY);
  }

  function recordAttemptHistory(entry) {
    const history = getHistoryItems();
    history.unshift({
      id: Date.now(),
      timestamp: Date.now(),
      ...entry
    });
    const trimmed = history.slice(0, 30);
    setStoredItems(STORAGE_KEY_HISTORY, trimmed);
    updateHistoryBadge();
  }

  function updateHistoryBadge() {
    if (!badgeHistoryCount) return;
    badgeHistoryCount.textContent = getHistoryItems().length;
  }

  function formatDuration(secs) {
    if (!secs || secs <= 0) return null;
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${s}s`;
  }

  function openHistoryModal() {
    if (!historyModal) return;
    renderHistoryList();
    historyModal.style.display = 'flex';
  }

  function renderHistoryList() {
    if (!historyList) return;
    const history = getHistoryItems();
    if (history.length === 0) {
      historyList.innerHTML = `<div class="history-empty">Todavía no completaste ningún intento. ¡Completá una práctica o simulacro para ver tu evolución!</div>`;
      return;
    }

    const modeLabels = {
      practice: 'Práctica',
      simulacro: 'Simulacro',
      flashcards: 'Flashcards',
      survival: 'Supervivencia'
    };

    historyList.innerHTML = history.map((item) => {
      const dateStr = new Date(item.timestamp).toLocaleString('es-AR', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
      });
      const durStr = formatDuration(item.durationSeconds);
      const modeClass = `mode-${item.mode || 'practice'}`;
      const modeLabel = modeLabels[item.mode] || 'Práctica';

      let scoreText = `${item.percentage}%`;
      let scoreClass = item.percentage >= 70 ? 'score-pass' : item.percentage >= 40 ? 'score-warn' : 'score-low';
      let subText = `${item.correct}/${item.total} aciertos`;

      if (item.mode === 'simulacro' && item.grade !== null && item.grade !== undefined) {
        scoreText = `${item.grade.toFixed(1)} / 10`;
        scoreClass = item.grade >= 7 ? 'score-pass' : item.grade >= 4 ? 'score-warn' : 'score-low';
        subText = `${item.correct}/${item.total} (${item.percentage}%)`;
      } else if (item.mode === 'survival') {
        scoreText = `Racha ${item.correct}`;
        scoreClass = item.correct >= 10 ? 'score-pass' : item.correct >= 5 ? 'score-warn' : 'score-low';
        subText = `Supervivencia Sudden Death`;
      } else if (item.mode === 'flashcards') {
        subText = `${item.correct} fáciles • ${item.errors} difíciles`;
      }

      const topic = TOPICS[item.topicId];
      if (topic && item.mode !== 'simulacro') {
        subText = `Parcial ${topic.parcial} · ${subText}`;
      }

      if (durStr) subText += ` • ${durStr}`;

      return `
        <div class="history-item">
          <div class="history-item-left">
            <div class="history-item-top">
              <span class="history-mode-badge ${modeClass}">${modeLabel}</span>
              <span class="history-date">${escapeHtml(dateStr)}</span>
            </div>
            <span class="history-title">${escapeHtml(item.topicTitle || 'Sesión')}</span>
            <span class="history-sub">${escapeHtml(subText)}</span>
          </div>
          <div class="history-item-score ${scoreClass}">${escapeHtml(scoreText)}</div>
        </div>
      `;
    }).join('');
  }

  let dialogResolver = null;
  function closeAppDialog(result) {
    if (!appDialogModal) return;
    appDialogModal.style.display = 'none';
    if (dialogResolver) {
      const resolve = dialogResolver;
      dialogResolver = null;
      resolve(result);
    }
  }

  if (btnDialogConfirm) {
    btnDialogConfirm.addEventListener('click', () => {
      playClickSound();
      closeAppDialog(true);
    });
  }
  if (btnDialogCancel) {
    btnDialogCancel.addEventListener('click', () => {
      playClickSound();
      closeAppDialog(false);
    });
  }
  if (appDialogModal) {
    appDialogModal.addEventListener('click', (e) => {
      if (e.target === appDialogModal) closeAppDialog(false);
    });
  }

  function showConfirmDialog({ title = 'Confirmar', message = '', confirmText = 'Confirmar', cancelText = 'Cancelar', danger = false } = {}) {
    if (!appDialogModal) return Promise.resolve(window.confirm(message));
    if (dialogResolver) closeAppDialog(false);

    appDialogTitle.textContent = title;
    appDialogMessage.textContent = message;
    btnDialogConfirm.textContent = confirmText;
    btnDialogCancel.textContent = cancelText;
    btnDialogCancel.style.display = 'inline-flex';
    btnDialogConfirm.className = danger ? 'btn btn-danger' : 'btn btn-primary';
    appDialogIcon.className = danger ? 'modal-icon dialog-icon-danger' : 'modal-icon dialog-icon-warning';
    appDialogModal.style.display = 'flex';

    return new Promise((resolve) => {
      dialogResolver = resolve;
      btnDialogConfirm.focus();
    });
  }

  function showAlertDialog({ title = 'Aviso', message = '', buttonText = 'Entendido' } = {}) {
    if (!appDialogModal) {
      window.alert(message);
      return Promise.resolve(true);
    }
    if (dialogResolver) closeAppDialog(false);

    appDialogTitle.textContent = title;
    appDialogMessage.textContent = message;
    btnDialogConfirm.textContent = buttonText;
    btnDialogCancel.style.display = 'none';
    btnDialogConfirm.className = 'btn btn-primary';
    appDialogIcon.className = 'modal-icon dialog-icon-info';
    appDialogModal.style.display = 'flex';

    return new Promise((resolve) => {
      dialogResolver = resolve;
      btnDialogConfirm.focus();
    });
  }

  let toastTimeout = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  function showCorsFallback(fileName, topicTitle) {
    corsModalFilename.textContent = fileName;
    corsModalFilebtn.textContent = fileName;
    corsModal.style.display = 'flex';
  }

  function readJsonFromFile(file) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!Array.isArray(data) || data.length === 0 || !data[0].q || !data[0].options) {
          throw new Error('El archivo no posee el formato esperado ({q, options, a, info}).');
        }

        let title = file.name.replace('.json', '').replace(/_/g, ' ');
        let detectedId = 'custom';
        for (const key in TOPICS) {
          if (file.name.includes(key) || TOPICS[key].file === file.name) {
            title = TOPICS[key].title;
            detectedId = key;
            break;
          }
        }

        masterQuestionsByTopic[detectedId] = data;
        updateTopicCardCounters();
        openLengthConfigModal(detectedId);
        showToast(`Archivo "${file.name}" cargado con éxito (${data.length} preguntas).`);
      } catch (err) {
        await showAlertDialog({
          title: 'Error al leer JSON',
          message: err.message
        });
      }
    };
    reader.readAsText(file, 'utf-8');
  }

});
