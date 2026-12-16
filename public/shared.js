/* Shared i18n (DE + EN), Studio Product Illustrations, Web Audio SFX, and Confetti */

export const I18N = {
  de: {
    brand: 'BidFlip',
    tagline: 'Schätzen. Bieten. Flippen.',
    curatorBtn: 'Backlog',
    nextRevealPrice: 'Marktwert flippen!',
    lobbyTitle: 'Mit dem Smartphone beitreten',
    lobbySub: 'QR-Code scannen oder Link im selben WLAN öffnen.',
    playersJoined: 'Spieler in der Lobby',
    waitingPlayers: 'Warte auf Spieler…',
    budgetLabel: 'Startbudget',
    roundsLabel: 'Runden',
    addBots: '+ 5 Demo-Bots',
    startGame: 'Auktion starten',
    resetGame: 'Neu starten',
    roundOf: (a, b) => `Runde ${a} von ${b}`,
    phasePresent: 'Präsentation',
    phaseBlind: 'Blindes Startgebot',
    phaseLive: 'Top-3 Bietergefecht',
    phaseSold: 'Zuschlag',
    phaseFinale: 'Großes Finale',
    phaseLeaderboard: 'Endergebnis',
    nextStartBlind: 'Blindes Bieten öffnen',
    nextCloseBlind: 'Top 3 auswerten',
    nextHammer: 'Sofort Zuschlag',
    nextProduct: 'Nächstes Produkt',
    nextStartFinale: 'Zum großen Finale',
    nextFinaleItem: 'Nächste Auflösung',
    nextLeaderboard: 'Sieger küren',
    lockedIn: 'Geboten',
    thinking: 'Überlegt…',
    bidsReceived: (a, b) => `${a} von ${b} Geboten eingegangen`,
    top3Header: 'Qualifiziert fürs Finale',
    currentHighest: 'Aktuelles Höchstgebot',
    leading: 'Führt',
    soldBanner: 'VERKAUFT!',
    unsoldBanner: 'NICHT VERKAUFT',
    unsoldDesc: 'Alle Spieler haben gepasst (0 €). Das Produkt entfällt.',
    instantWinNote: 'Einziges Gebot — Direktzuschlag!',
    secretValue: 'Echter Marktwert bleibt geheim',
    paidBy: 'Ersteigert von',
    paidPrice: 'Gezahltes Gebot',
    marketValue: 'Echter Marktwert',
    profitLabel: 'GEWINN',
    lossLabel: 'VERLUST',
    evenLabel: 'NULLRUNDEN-DEAL',
    finaleOf: (a, b) => `Auflösung ${a} von ${b}`,
    winnerTitle: 'Sieger des Abends',
    bestDeal: 'Bester Deal',
    biggestOverpay: 'Größter Fehlkauf',
    mostItems: 'Shopping-König',
    mostBids: 'Meiste Gebote',
    biggestSaver: 'Sparfuchs',
    itemsSuffix: 'Produkte',
    bidsSuffix: 'Gebote',
    colPlayer: 'Spieler',
    colItems: 'Käufe',
    colBids: 'Gebote',
    colCash: 'Restgeld',
    colSales: 'Erlös',
    colTotal: 'Gesamt',
    /* Phone controller */
    joinTitle: 'Der Auktion beitreten',
    namePlaceholder: 'Dein Name (z. B. Alex)',
    pickColor: 'Symbol wählen (einmalig)',
    joinBtn: 'Beitreten',
    myBudget: 'Restbudget',
    myInventory: 'Inventar',
    emptyInventory: 'Noch keine Produkte ersteigert.',
    waitingHost: 'Warte auf den Host…',
    lookAtTv: 'Schau auf den TV — neues Produkt!',
    blindTitle: 'Dein blindes Startgebot',
    blindSub: '0 € = Passen. Die Top 3 ziehen ins Live-Finale ein.',
    passBtn: 'Passen (0 €)',
    lockBidBtn: 'Gebot geheim abgeben',
    bidLockedTitle: 'Gebot gespeichert!',
    bidLockedSub: (amt) => amt === 0 ? 'Du hast gepasst (0 €).' : `Dein geheimes Gebot: ${amt} €`,
    youQualified: 'DU BIST IN DEN TOP 3!',
    youEliminated: 'Zuschauer-Modus',
    eliminatedSub: 'Du bist in dieser Runde ausgeschieden — schau dem Bietergefecht zu.',
    youLead: 'Du führst gerade!',
    outbidNow: 'Überbieten:',
    notEnoughBudget: 'Budget reicht nicht',
    soldToYou: 'Zuschlag für dich!',
    soldToOther: (n) => `Geht an ${n}`,
    finaleWatchTv: 'Großes Finale läuft auf dem TV!',
    yourNetWorth: 'Aktuelles Vermögen',
    paidShort: 'Gezahlt',
    soldForShort: 'Wert',
    openPhoneDemo: 'Handy-Testfenster',
    mute: 'Ton aus',
    unmute: 'Ton an',
  },
  en: {
    brand: 'BidFlip',
    tagline: 'Estimate. Bid. Flip.',
    curatorBtn: 'Backlog',
    nextRevealPrice: 'Flip market value!',
    lobbyTitle: 'Join with your smartphone',
    lobbySub: 'Scan the QR code or open the link on the same Wi-Fi.',
    playersJoined: 'Players in lobby',
    waitingPlayers: 'Waiting for players…',
    budgetLabel: 'Starting budget',
    roundsLabel: 'Rounds',
    addBots: '+ 5 Demo Bots',
    startGame: 'Start auction',
    resetGame: 'New game',
    roundOf: (a, b) => `Round ${a} of ${b}`,
    phasePresent: 'Presentation',
    phaseBlind: 'Blind Opening Bid',
    phaseLive: 'Top-3 Live Battle',
    phaseSold: 'Sold',
    phaseFinale: 'Grand Finale',
    phaseLeaderboard: 'Final Standings',
    nextStartBlind: 'Open blind bidding',
    nextCloseBlind: 'Reveal Top 3',
    nextHammer: 'Hammer now',
    nextProduct: 'Next product',
    nextStartFinale: 'Start Grand Finale',
    nextFinaleItem: 'Next reveal',
    nextLeaderboard: 'Crown winner',
    lockedIn: 'Locked',
    thinking: 'Thinking…',
    bidsReceived: (a, b) => `${a} of ${b} bids submitted`,
    top3Header: 'Qualified for live battle',
    currentHighest: 'Current highest bid',
    leading: 'Leading',
    soldBanner: 'SOLD!',
    unsoldBanner: 'UNSOLD',
    unsoldDesc: 'Everyone passed (€0). Skipping this item.',
    instantWinNote: 'Only bidder — instant win!',
    secretValue: 'True market value stays secret',
    paidBy: 'Won by',
    paidPrice: 'Price paid',
    marketValue: 'True market value',
    profitLabel: 'PROFIT',
    lossLabel: 'LOSS',
    evenLabel: 'BREAK EVEN',
    finaleOf: (a, b) => `Reveal ${a} of ${b}`,
    winnerTitle: 'Champion of the Night',
    bestDeal: 'Best Deal',
    biggestOverpay: 'Biggest Overpay',
    mostItems: 'Most Bought',
    mostBids: 'Most Active Bidder',
    biggestSaver: 'Biggest Saver',
    itemsSuffix: 'items',
    bidsSuffix: 'bids',
    colPlayer: 'Player',
    colItems: 'Won',
    colBids: 'Bids',
    colCash: 'Cash',
    colSales: 'Sales',
    colTotal: 'Net worth',
    /* Phone controller */
    joinTitle: 'Join the auction',
    namePlaceholder: 'Your name (e.g. Alex)',
    pickColor: 'Pick your unique symbol',
    joinBtn: 'Join game',
    myBudget: 'Budget left',
    myInventory: 'Inventory',
    emptyInventory: 'No items won yet.',
    waitingHost: 'Waiting for host…',
    lookAtTv: 'Eyes on the TV — new item!',
    blindTitle: 'Your blind opening bid',
    blindSub: '€0 = Pass. Top 3 highest bidders enter the live battle.',
    passBtn: 'Pass (€0)',
    lockBidBtn: 'Lock secret bid',
    bidLockedTitle: 'Bid locked in!',
    bidLockedSub: (amt) => amt === 0 ? 'You passed (€0).' : `Your secret bid: €${amt}`,
    youQualified: 'YOU MADE THE TOP 3!',
    youEliminated: 'Spectator Mode',
    eliminatedSub: 'You are out for this round — enjoy the bidding war.',
    youLead: 'You are leading!',
    outbidNow: 'Raise bid:',
    notEnoughBudget: 'Not enough budget',
    soldToYou: 'You won it!',
    soldToOther: (n) => `Won by ${n}`,
    finaleWatchTv: 'Grand Finale live on the TV!',
    yourNetWorth: 'Current net worth',
    paidShort: 'Paid',
    soldForShort: 'Value',
    openPhoneDemo: 'Open phone tester',
    mute: 'Mute',
    unmute: 'Sound on',
  },
};

export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeImgUrl(u) {
  const s = String(u || '').trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(s) ? s : '';
}

export function fmtEur(val, lang = 'de') {
  const n = Math.round(Number(val) || 0);
  const abs = Math.abs(n).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
  const sign = n < 0 ? '−' : '';
  return lang === 'de' ? `${sign}${abs} €` : `${sign}€${abs}`;
}

export function fmtDelta(val, lang = 'de') {
  const n = Math.round(Number(val) || 0);
  const abs = Math.abs(n).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  return lang === 'de' ? `${sign}${abs} €` : `${sign}€${abs}`;
}

/* ===================== WEB AUDIO SFX ===================== */
class SoundEngine {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
    const c = this.ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  join() { this.tone(520, 0.12, 'triangle', 0.1); this.tone(780, 0.16, 'triangle', 0.1, 0.07); }
  bid() { this.tone(587, 0.09, 'triangle', 0.13); this.tone(880, 0.15, 'sine', 0.13, 0.06); }
  tick() { this.tone(920, 0.05, 'square', 0.05); }
  gavel() {
    this.tone(150, 0.18, 'triangle', 0.22, 0);
    this.tone(110, 0.24, 'triangle', 0.24, 0.18);
  }
  profit() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.12, i * 0.07));
  }
  loss() {
    [340, 290, 230].forEach((f, i) => this.tone(f, 0.26, 'sawtooth', 0.07, i * 0.11));
  }
  fanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.42, 'triangle', 0.13, i * 0.08));
  }
}
export const SFX = new SoundEngine();

/* ===================== CONFETTI ENGINE ===================== */
export function burstConfetti(colors = ['#f59e0b', '#10b981', '#f43f5e', '#38bdf8', '#fde047']) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const parts = Array.from({ length: 110 }, () => ({
    x: canvas.width * (0.25 + Math.random() * 0.5),
    y: canvas.height * 0.42,
    vx: (Math.random() - 0.5) * 16,
    vy: -6 - Math.random() * 13,
    g: 0.36 + Math.random() * 0.12,
    w: 7 + Math.random() * 6,
    h: 4 + Math.random() * 4,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.24,
    c: colors[Math.floor(Math.random() * colors.length)],
    life: 1,
  }));
  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.vx *= 0.99;
      p.rot += p.vr;
      p.life -= 0.011;
      if (p.life > 0 && p.y < canvas.height + 40) {
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }
    if (alive > 0) requestAnimationFrame(frame);
    else canvas.remove();
  }
  requestAnimationFrame(frame);
}

/* ===================== STUDIO SVG PRODUCT ART ===================== */
export function productArt(product) {
  const safeSrc = safeImgUrl(product?.image);
  if (safeSrc) {
    return `<div class="prod-photo-stage"><img src="${esc(safeSrc)}" alt="${esc(product.en?.title || '')}" class="prod-img" loading="eager"></div>`;
  }
  const c = product?.accent || '#f59e0b';
  const shapes = {
    espresso: `<rect x="82" y="54" width="56" height="106" rx="12" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><line x1="82" y1="88" x2="138" y2="88" stroke="${c}" stroke-width="2"/><path d="M110 54V36h44v14" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="154" cy="54" r="7" fill="${c}"/><line x1="94" y1="108" x2="126" y2="108" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>`,
    projector: `<rect x="44" y="76" width="132" height="68" rx="14" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><circle cx="92" cy="110" r="22" fill="#0d1117" stroke="#fff" stroke-width="2.5"/><circle cx="92" cy="110" r="10" fill="${c}"/><line x1="132" y1="98" x2="160" y2="98" stroke="rgba(255,255,255,0.4)" stroke-width="2.5"/><line x1="132" y1="110" x2="160" y2="110" stroke="rgba(255,255,255,0.4)" stroke-width="2.5"/><line x1="132" y1="122" x2="152" y2="122" stroke="rgba(255,255,255,0.4)" stroke-width="2.5"/>`,
    lamp: `<path d="M68 88c0-24 19-42 42-42s42 18 42 42H68z" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="2.5"/><line x1="110" y1="88" x2="110" y2="156" stroke="#fff" stroke-width="3"/><rect x="82" y="156" width="56" height="10" rx="5" fill="${c}"/>`,
    turntable: `<rect x="42" y="54" width="136" height="112" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/><circle cx="96" cy="110" r="42" fill="#111" stroke="${c}" stroke-width="2.5"/><circle cx="96" cy="110" r="13" fill="${c}"/><circle cx="96" cy="110" r="3" fill="#111"/><path d="M156 76v46l-24 22" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    cooler: `<rect x="46" y="72" width="128" height="86" rx="10" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><line x1="46" y1="96" x2="174" y2="96" stroke="${c}" stroke-width="2.5"/><rect x="76" y="90" width="12" height="18" rx="3" fill="#fff"/><rect x="132" y="90" width="12" height="18" rx="3" fill="#fff"/><path d="M74 72V58h72v14" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2.5"/>`,
    knife: `<path d="M36 126l88-52c14-8 30-6 44 4l-16 28-100 32-16-12z" fill="rgba(255,255,255,0.12)" stroke="#fff" stroke-width="2.2"/><path d="M152 106l32-18 8 14-32 18z" fill="${c}"/>`,
    keyboard: `<rect x="34" y="76" width="152" height="68" rx="10" fill="rgba(255,255,255,0.07)" stroke="${c}" stroke-width="2.5"/><g fill="rgba(255,255,255,0.45)"><rect x="48" y="90" width="14" height="10" rx="2"/><rect x="66" y="90" width="14" height="10" rx="2"/><rect x="84" y="90" width="14" height="10" rx="2"/><rect x="102" y="90" width="14" height="10" rx="2"/><rect x="120" y="90" width="14" height="10" rx="2"/><rect x="138" y="90" width="14" height="10" rx="2"/><rect x="52" y="106" width="18" height="10" rx="2"/><rect x="74" y="106" width="18" height="10" rx="2"/><rect x="96" y="106" width="18" height="10" rx="2"/><rect x="118" y="106" width="18" height="10" rx="2"/><rect x="66" y="122" width="72" height="10" rx="2" fill="${c}"/></g><circle cx="168" cy="95" r="7" fill="${c}"/>`,
    camera: `<rect x="52" y="64" width="116" height="92" rx="16" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><circle cx="110" cy="112" r="24" fill="#0d1117" stroke="#fff" stroke-width="2.5"/><circle cx="110" cy="112" r="10" fill="${c}"/><rect x="134" y="76" width="20" height="10" rx="3" fill="${c}"/><rect x="68" y="76" width="14" height="10" rx="3" fill="rgba(255,255,255,0.5)"/>`,
    pizza: `<path d="M46 132c0-38 28-64 64-64s64 26 64 64H46z" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><path d="M84 132c0-16 11-26 26-26s26 10 26 26H84z" fill="${c}" fill-opacity="0.35" stroke="${c}" stroke-width="2"/><line x1="64" y1="132" x2="54" y2="162" stroke="#fff" stroke-width="3"/><line x1="156" y1="132" x2="166" y2="162" stroke="#fff" stroke-width="3"/>`,
    weather: `<path d="M110 46c22 34 34 54 34 74a34 34 0 1 1-68 0c0-20 12-40 34-74z" fill="${c}" fill-opacity="0.16" stroke="${c}" stroke-width="2.5"/><rect x="78" y="156" width="64" height="12" rx="4" fill="#c28b59"/>`,
    powerbank: `<rect x="66" y="48" width="88" height="124" rx="14" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><rect x="82" y="68" width="56" height="34" rx="6" fill="#0b1015" stroke="rgba(255,255,255,0.22)"/><path d="M112 75l-8 11h7l-3 10 9-12h-7l2-9z" fill="${c}"/>`,
    clock: `<rect x="38" y="68" width="144" height="84" rx="12" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><rect x="52" y="82" width="52" height="56" rx="6" fill="#101318" stroke="rgba(255,255,255,0.22)"/><rect x="116" y="82" width="52" height="56" rx="6" fill="#101318" stroke="rgba(255,255,255,0.22)"/><line x1="52" y1="110" x2="168" y2="110" stroke="${c}" stroke-width="2"/>`,
    kettle: `<path d="M74 68h62l10 80H64l10-80z" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><path d="M68 128c-18-6-22-26-26-44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M140 84c18 0 22 44 4 48" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><rect x="58" y="152" width="94" height="10" rx="5" fill="${c}"/>`,
    tent: `<path d="M36 86c36 52 112 52 148 0" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/><path d="M52 104c28 32 88 32 116 0" fill="${c}" fill-opacity="0.22" stroke="#fff" stroke-width="2"/><circle cx="36" cy="86" r="5" fill="#fff"/><circle cx="184" cy="86" r="5" fill="#fff"/>`,
    speaker: `<rect x="74" y="46" width="72" height="128" rx="34" fill="rgba(255,255,255,0.08)" stroke="${c}" stroke-width="2.5"/><circle cx="110" cy="86" r="18" fill="#0d1117" stroke="${c}" stroke-width="2"/><circle cx="110" cy="134" r="22" fill="#0d1117" stroke="#fff" stroke-width="2"/><circle cx="110" cy="134" r="7" fill="${c}"/>`,
  };
  const body = shapes[product?.icon] || shapes.espresso;
  return `<svg class="prod-svg" viewBox="0 0 220 220" aria-hidden="true">
    <defs><radialGradient id="pg-${product?.id || 'x'}" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="${c}" stop-opacity="0.28"/><stop offset="100%" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="110" cy="110" r="96" fill="url(#pg-${product?.id || 'x'})"/>
    ${body}
  </svg>`;
}
