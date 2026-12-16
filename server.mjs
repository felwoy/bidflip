import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  getAllProducts,
  getProductCounts,
  getRandomActiveProducts,
  getProductById,
  upsertProduct,
  toggleProductActive,
  deleteProduct,
  saveMatchResult,
  getMatchHistory,
} from './db.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT) || 4175;
const PUBLIC_URL = (process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');
const BOOKMARKLET_KEY = crypto.randomBytes(12).toString('hex');
const MAX_PLAYERS = 25;
const MAX_SSE_TOTAL = 80;
const MAX_SSE_PER_IP = 30;

const AVATAR_COLORS = [
  '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#ec4899',
  '#14b8a6', '#f97316', '#84cc16', '#06b6d4', '#eab308'
];

const AVATAR_SYMBOLS = [
  '🐎', '⚽', '🦊', '🚀', '🎸', '🐙', '🦁', '🌵',
  '🦉', '⚡', '🎲', '👑', '🦈', '🍄', '💎', '🛸',
  '🦖', '🦩', '🐝', '🦀', '🐼', '🦄', '🐸', '🐧',
  '🍕', '🌮', '🍩', '🥑', '🌶️', '🥨', '🧀', '🍍',
  '🏀', '🎳', '🎯', '🏆', '⚓', '🧭', '🔥', '🌈'
];

function nextFreeSymbol(preferred = null) {
  const taken = new Set(state.players.map(p => p.avatar));
  if (preferred && AVATAR_SYMBOLS.includes(preferred) && !taken.has(preferred)) return preferred;
  return AVATAR_SYMBOLS.find(s => !taken.has(s)) || '🎯';
}

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return '127.0.0.1';
}

const LAN_IP = getLanIp();

function getReqProto(req) {
  const xf = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (xf === 'https' || xf === 'http') return xf;
  return 'http';
}

function resolveJoinUrl(req) {
  if (PUBLIC_URL) return `${PUBLIC_URL}/play`;
  const host = String(req?.headers?.host || '').trim();
  if (host && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
    return `${getReqProto(req)}://${host}/play`;
  }
  return `http://${LAN_IP}:${PORT}/play`;
}

/* ===================== GAME STATE ===================== */
let state = createInitialState();
const sseClients = new Set();
let countdownTimer = null;
let botTimers = [];

function createInitialState() {
  return {
    phase: 'lobby', // lobby | present | blind | live | sold | finale_item | leaderboard
    config: {
      startingBudget: 1000,
      roundCount: 8,
      liveStartSeconds: 12,
      liveResetSeconds: 8,
    },
    players: [], // { id, name, color, budget, isBot, inventory: [{ productId, paid, marketValue?, revealed? }] }
    products: [], // selected products for this game
    roundIndex: 0,
    blindBids: {}, // playerId -> { amount, ts }
    live: null, // { qualifiers: [{id, name, color, blindBid}], currentBid, leaderId, endsAt, history: [{playerId, name, color, amount, delta, ts}] }
    lastSold: null, // { productId, unsold, winnerId, winnerName, winnerColor, paid, instantWin }
    soldItems: [], // [{ productId, winnerId, winnerName, winnerColor, paid, revealed, marketValue, profit }]
    finaleIndex: 0,
    joinUrl: `http://${LAN_IP}:${PORT}/play`,
    localJoinUrl: `http://localhost:${PORT}/play`,
  };
}

function clearTimers() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
  botTimers.forEach(t => clearTimeout(t));
  botTimers = [];
}

function sanitizeProduct(p, includeValue = false) {
  if (!p) return null;
  const out = {
    id: p.id,
    brand: p.brand || '',
    category: p.category,
    image: p.image || '',
    icon: p.icon || '',
    accent: p.accent,
    de: p.de,
    en: p.en,
  };
  if (includeValue) out.marketValue = p.marketValue;
  return out;
}

function buildPublicState(forPlayerId = null, joinUrlOverride = null) {
  const currentProductRaw = state.products[state.roundIndex] || null;
  const isFinale = state.phase === 'finale_item' || state.phase === 'leaderboard';
  const currentFinaleItem = state.phase === 'finale_item' ? state.soldItems[state.finaleIndex] : null;
  const finaleProductRaw = currentFinaleItem
    ? (state.products.find(p => p.id === currentFinaleItem.productId) || getProductById(currentFinaleItem.productId))
    : null;

  const blindSubmittedIds = Object.keys(state.blindBids);

  const playersPublic = state.players.map(pl => {
    const inv = pl.inventory.map(item => {
      const prod = state.products.find(p => p.id === item.productId) || getProductById(item.productId);
      const soldRec = state.soldItems.find(s => s.productId === item.productId);
      const rev = Boolean(soldRec && soldRec.revealed);
      return {
        productId: item.productId,
        brand: prod?.brand || '',
        image: prod?.image || '',
        paid: item.paid,
        de: prod?.de,
        en: prod?.en,
        icon: prod?.icon,
        accent: prod?.accent,
        revealed: rev,
        marketValue: rev ? prod?.marketValue : undefined,
        profit: rev ? (prod.marketValue - item.paid) : undefined,
      };
    });
    const revealedRevenue = inv.reduce((sum, i) => sum + (i.revealed ? i.marketValue : 0), 0);
    const revealedProfit = inv.reduce((sum, i) => sum + (i.revealed ? i.profit : 0), 0);
    return {
      id: pl.id,
      name: pl.name,
      avatar: pl.avatar || '🎯',
      color: pl.color,
      budget: pl.budget,
      isBot: pl.isBot,
      hasBidBlind: blindSubmittedIds.includes(pl.id),
      inventoryCount: inv.length,
      totalBids: pl.stats?.totalBids || 0,
      liveRaises: pl.stats?.liveRaises || 0,
      top3Count: pl.stats?.top3Count || 0,
      passes: pl.stats?.passes || 0,
      totalSpent: inv.reduce((sum, i) => sum + i.paid, 0),
      inventory: (forPlayerId === pl.id || isFinale) ? inv : undefined,
      revealedRevenue,
      revealedProfit,
      netWorth: pl.budget + revealedRevenue,
    };
  });

  // Leaderboard calculation when in leaderboard phase
  let leaderboard = null;
  let awards = null;
  if (state.phase === 'leaderboard') {
    const ranked = [...playersPublic].sort((a, b) => {
      if (b.netWorth !== a.netWorth) return b.netWorth - a.netWorth;
      if (b.revealedProfit !== a.revealedProfit) return b.revealedProfit - a.revealedProfit;
      return b.inventoryCount - a.inventoryCount;
    });
    leaderboard = ranked.map((p, idx) => ({
      ...p,
      rank: idx + 1,
      totalDelta: p.netWorth - state.config.startingBudget,
    }));

    const revealedItems = state.soldItems.filter(s => s.revealed);
    const byItems = [...leaderboard].sort((a, b) => b.inventoryCount - a.inventoryCount);
    const byBids = [...leaderboard].sort((a, b) => b.totalBids - a.totalBids);
    const byCash = [...leaderboard].sort((a, b) => b.budget - a.budget);

    awards = {
      bestDeal: null,
      biggestOverpay: null,
      mostItems: byItems[0] && byItems[0].inventoryCount > 0 ? { name: byItems[0].name, color: byItems[0].color, count: byItems[0].inventoryCount, spent: byItems[0].totalSpent } : null,
      mostBids: byBids[0] && byBids[0].totalBids > 0 ? { name: byBids[0].name, color: byBids[0].color, count: byBids[0].totalBids, raises: byBids[0].liveRaises } : null,
      biggestSaver: byCash[0] ? { name: byCash[0].name, color: byCash[0].color, cash: byCash[0].budget, passes: byCash[0].passes } : null,
    };
    if (revealedItems.length) {
      const best = [...revealedItems].sort((a, b) => b.profit - a.profit)[0];
      const worst = [...revealedItems].sort((a, b) => a.profit - b.profit)[0];
      const bestProd = state.products.find(p => p.id === best.productId) || getProductById(best.productId);
      const worstProd = state.products.find(p => p.id === worst.productId) || getProductById(worst.productId);
      awards.bestDeal = best.profit > 0 ? { ...best, product: sanitizeProduct(bestProd, true) } : null;
      awards.biggestOverpay = worst.profit < 0 ? { ...worst, product: sanitizeProduct(worstProd, true) } : null;
    }
  }

  return {
    now: Date.now(),
    phase: state.phase,
    config: state.config,
    joinUrl: joinUrlOverride || state.joinUrl,
    localJoinUrl: joinUrlOverride || state.localJoinUrl,
    roundIndex: state.roundIndex,
    totalRounds: state.products.length || state.config.roundCount,
    currentProduct: sanitizeProduct(currentProductRaw, false),
    blindCount: blindSubmittedIds.length,
    myBlindBid: forPlayerId && state.blindBids[forPlayerId] ? state.blindBids[forPlayerId].amount : null,
    live: state.live ? {
      ...state.live,
      remainingMs: Math.max(0, state.live.endsAt - Date.now()),
    } : null,
    lastSold: state.lastSold,
    soldCount: state.soldItems.length,
    finaleIndex: state.finaleIndex,
    finaleTotal: state.soldItems.length,
    finaleItem: currentFinaleItem ? {
      ...currentFinaleItem,
      marketValue: currentFinaleItem.revealed ? currentFinaleItem.marketValue : undefined,
      profit: currentFinaleItem.revealed ? currentFinaleItem.profit : undefined,
      product: sanitizeProduct(finaleProductRaw, currentFinaleItem.revealed),
    } : null,
    players: playersPublic,
    avatarSymbols: AVATAR_SYMBOLS,
    takenSymbols: state.players.map(p => p.avatar),
    leaderboard,
    awards,
  };
}

function broadcast() {
  for (const client of sseClients) {
    try {
      const payload = JSON.stringify(buildPublicState(client.playerId, client.joinUrl));
      client.res.write(`data: ${payload}\n\n`);
    } catch {
      sseClients.delete(client);
    }
  }
}

setInterval(() => {
  for (const client of sseClients) {
    try { client.res.write(': ping\n\n'); } catch { sseClients.delete(client); }
  }
}, 25000).unref();

/* ===================== BOT AI (for instant solo testing) ===================== */
function checkAllBlindBidsIn() {
  if (state.phase !== 'blind' || state.players.length === 0) return;
  if (Object.keys(state.blindBids).length >= state.players.length) {
    const t = setTimeout(() => {
      if (state.phase === 'blind' && Object.keys(state.blindBids).length >= state.players.length) {
        resolveBlindBids();
      }
    }, 750);
    botTimers.push(t);
  }
}

function scheduleBotBlindBids() {
  const prod = state.products[state.roundIndex];
  if (!prod) return;
  const bots = state.players.filter(p => p.isBot);
  bots.forEach((bot, idx) => {
    const delay = 700 + Math.floor(Math.random() * 2400) + idx * 180;
    const t = setTimeout(() => {
      if (state.phase !== 'blind' || state.blindBids[bot.id]) return;
      // Bot estimates market value with +-40% human error
      const est = prod.marketValue * (0.55 + Math.random() * 0.75);
      const wantPass = Math.random() < 0.18 || bot.budget < 15;
      const raw = wantPass ? 0 : Math.min(bot.budget, Math.max(5, Math.round((est * 0.65) / 5) * 5));
      state.blindBids[bot.id] = { amount: raw, ts: Date.now() };
      broadcast();
      checkAllBlindBidsIn();
    }, delay);
    botTimers.push(t);
  });
}

function scheduleBotLiveReaction() {
  if (state.phase !== 'live' || !state.live) return;
  const prod = state.products[state.roundIndex];
  if (!prod) return;
  const qualifiedBots = state.live.qualifiers
    .map(q => state.players.find(p => p.id === q.id))
    .filter(p => p && p.isBot && p.id !== state.live.leaderId);

  qualifiedBots.forEach(bot => {
    // Each bot has a personal max willingness around 0.85x..1.25x market value
    const maxWilling = Math.min(bot.budget, Math.round(prod.marketValue * (0.8 + ((bot.name.charCodeAt(0) % 5) * 0.11))));
    const increments = [5, 10, 25];
    const inc = increments[Math.floor(Math.random() * increments.length)];
    const nextBid = state.live.currentBid + inc;
    if (nextBid <= maxWilling && Math.random() < 0.68) {
      const delay = 1400 + Math.floor(Math.random() * 3400);
      const t = setTimeout(() => {
        if (state.phase !== 'live' || !state.live || state.live.leaderId === bot.id) return;
        const freshNext = state.live.currentBid + inc;
        if (freshNext <= bot.budget && freshNext <= maxWilling) {
          placeLiveBid(bot.id, inc);
        }
      }, delay);
      botTimers.push(t);
    }
  });
}

/* ===================== GAME FLOW TRANSITIONS ===================== */
function finalizeSale() {
  clearTimers();
  const prod = state.products[state.roundIndex];
  if (!prod || !state.live) return;

  const winner = state.players.find(p => p.id === state.live.leaderId);
  const paid = state.live.currentBid;
  if (winner) {
    winner.budget = Math.max(0, winner.budget - paid);
    winner.inventory.push({ productId: prod.id, paid });
    state.soldItems.push({
      productId: prod.id,
      winnerId: winner.id,
      winnerName: winner.name,
      winnerAvatar: winner.avatar,
      winnerColor: winner.color,
      paid,
      revealed: false,
      marketValue: prod.marketValue,
      profit: prod.marketValue - paid,
    });
    state.lastSold = {
      productId: prod.id,
      unsold: false,
      instantWin: false,
      winnerId: winner.id,
      winnerName: winner.name,
      winnerAvatar: winner.avatar,
      winnerColor: winner.color,
      paid,
    };
  }
  state.phase = 'sold';
  state.live = null;
  broadcast();
}

function startLiveCountdown() {
  clearTimers();
  countdownTimer = setInterval(() => {
    if (state.phase !== 'live' || !state.live) {
      clearTimers();
      return;
    }
    if (Date.now() >= state.live.endsAt) {
      finalizeSale();
    }
  }, 150);
  scheduleBotLiveReaction();
}

function placeLiveBid(playerId, delta) {
  if (state.phase !== 'live' || !state.live) return { error: 'Not in live auction' };
  const allowedDeltas = [5, 10, 25, 50];
  if (!allowedDeltas.includes(delta)) return { error: 'Invalid bid increment' };
  const isQualifier = state.live.qualifiers.some(q => q.id === playerId);
  if (!isQualifier) return { error: 'Not in Top 3' };
  if (state.live.leaderId === playerId) return { error: 'Already highest bidder' };

  const player = state.players.find(p => p.id === playerId);
  if (!player) return { error: 'Player not found' };

  const nextBid = state.live.currentBid + delta;
  if (nextBid > player.budget) return { error: 'Insufficient budget' };

  state.live.currentBid = nextBid;
  state.live.leaderId = player.id;
  if (!player.stats) player.stats = { totalBids: 0, liveRaises: 0, top3Count: 0, passes: 0 };
  player.stats.totalBids += 1;
  player.stats.liveRaises += 1;
  state.live.endsAt = Date.now() + state.config.liveResetSeconds * 1000;
  state.live.history.unshift({
    playerId: player.id,
    name: player.name,
    avatar: player.avatar,
    color: player.color,
    amount: nextBid,
    delta,
    ts: Date.now(),
  });
  state.live.history = state.live.history.slice(0, 12);

  botTimers.forEach(t => clearTimeout(t));
  botTimers = [];
  scheduleBotLiveReaction();
  broadcast();
  return { ok: true, currentBid: nextBid };
}

function resolveBlindBids() {
  clearTimers();
  const prod = state.products[state.roundIndex];
  // Record blind bid stats (bids > 0 vs passes)
  state.players.forEach(pl => {
    if (!pl.stats) pl.stats = { totalBids: 0, liveRaises: 0, top3Count: 0, passes: 0 };
    const b = state.blindBids[pl.id];
    if (b && b.amount > 0) pl.stats.totalBids += 1;
    else pl.stats.passes += 1;
  });
  const entries = Object.entries(state.blindBids)
    .map(([pid, info]) => {
      const p = state.players.find(pl => pl.id === pid);
      return p ? { id: p.id, name: p.name, avatar: p.avatar, color: p.color, amount: info.amount, ts: info.ts } : null;
    })
    .filter(e => e && e.amount > 0)
    // Highest bid first; earliest submission breaks ties!
    .sort((a, b) => (b.amount !== a.amount ? b.amount - a.amount : a.ts - b.ts));

  // Edge case 1: Everyone passed (€0)
  if (entries.length === 0) {
    state.lastSold = { productId: prod.id, unsold: true };
    state.phase = 'sold';
    broadcast();
    return;
  }

  // Edge case 2: Only 1 bidder > €0 -> instant win at their blind bid!
  if (entries.length === 1) {
    const winEntry = entries[0];
    const winner = state.players.find(p => p.id === winEntry.id);
    winner.budget = Math.max(0, winner.budget - winEntry.amount);
    winner.inventory.push({ productId: prod.id, paid: winEntry.amount });
    state.soldItems.push({
      productId: prod.id,
      winnerId: winner.id,
      winnerName: winner.name,
      winnerAvatar: winner.avatar,
      winnerColor: winner.color,
      paid: winEntry.amount,
      revealed: false,
      marketValue: prod.marketValue,
      profit: prod.marketValue - winEntry.amount,
    });
    state.lastSold = {
      productId: prod.id,
      unsold: false,
      instantWin: true,
      winnerId: winner.id,
      winnerName: winner.name,
      winnerAvatar: winner.avatar,
      winnerColor: winner.color,
      paid: winEntry.amount,
    };
    state.phase = 'sold';
    broadcast();
    return;
  }

  // Top 3 (or Top 2 if only 2 bid) enter live bidding battle
  const top3 = entries.slice(0, 3);
  top3.forEach(e => {
    const pl = state.players.find(p => p.id === e.id);
    if (pl) {
      if (!pl.stats) pl.stats = { totalBids: 0, liveRaises: 0, top3Count: 0, passes: 0 };
      pl.stats.top3Count += 1;
    }
  });
  const leader = top3[0];
  state.live = {
    qualifiers: top3.map(e => ({ id: e.id, name: e.name, avatar: e.avatar, color: e.color, blindBid: e.amount })),
    currentBid: leader.amount,
    leaderId: leader.id,
    endsAt: Date.now() + state.config.liveStartSeconds * 1000,
    history: [{
      playerId: leader.id,
      name: leader.name,
      avatar: leader.avatar,
      color: leader.color,
      amount: leader.amount,
      delta: 0,
      ts: Date.now(),
    }],
  };
  state.phase = 'live';
  startLiveCountdown();
  broadcast();
}

function advanceHost() {
  if (state.phase === 'lobby') {
    if (state.players.length < 1) return { error: 'Need at least 1 player' };
    const picked = getRandomActiveProducts(state.config.roundCount);
    if (picked.length < 1) return { error: 'No active products in database' };
    state.products = picked;
    state.roundIndex = 0;
    state.soldItems = [];
    state.players.forEach(p => {
      p.budget = state.config.startingBudget;
      p.inventory = [];
      p.stats = { totalBids: 0, liveRaises: 0, top3Count: 0, passes: 0 };
    });
    state.phase = 'present';
    broadcast();
    return { ok: true };
  }

  if (state.phase === 'present') {
    state.blindBids = {};
    state.phase = 'blind';
    broadcast();
    scheduleBotBlindBids();
    return { ok: true };
  }

  if (state.phase === 'blind') {
    resolveBlindBids();
    return { ok: true };
  }

  if (state.phase === 'live') {
    finalizeSale();
    return { ok: true };
  }

  if (state.phase === 'sold') {
    if (state.roundIndex + 1 < state.products.length) {
      state.roundIndex += 1;
      state.blindBids = {};
      state.lastSold = null;
      state.phase = 'present';
    } else if (state.soldItems.length > 0) {
      state.finaleIndex = 0;
      state.phase = 'finale_item';
    } else {
      state.phase = 'leaderboard';
    }
    broadcast();
    return { ok: true };
  }

  if (state.phase === 'finale_item') {
    const item = state.soldItems[state.finaleIndex];
    if (item && !item.revealed) {
      item.revealed = true;
      broadcast();
      return { ok: true };
    }
    if (state.finaleIndex + 1 < state.soldItems.length) {
      state.finaleIndex += 1;
    } else {
      state.phase = 'leaderboard';
      const pub = buildPublicState(null);
      if (pub.leaderboard && pub.leaderboard[0]) {
        saveMatchResult({
          winnerName: pub.leaderboard[0].name,
          winnerNetWorth: pub.leaderboard[0].netWorth,
          playerCount: state.players.length,
          roundsPlayed: state.products.length,
          summary: pub.leaderboard.map(r => ({ name: r.name, netWorth: r.netWorth, delta: r.totalDelta })),
        });
      }
    }
    broadcast();
    return { ok: true };
  }

  return { ok: true };
}

/* ===================== HTTP SERVER ===================== */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 1e5) req.destroy(); });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
};

function json(res, code, data, extraHeaders = {}) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...SEC_HEADERS,
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const p = u.pathname;

  /* Health check (Cloud Run / load balancers) */
  if (p === '/healthz' && req.method === 'GET') {
    return json(res, 200, { ok: true, players: state.players.length, phase: state.phase });
  }

  /* Tight CORS preflight ONLY for the personal bookmarklet endpoint */
  if (req.method === 'OPTIONS' && p === '/api/curator/products') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': req.headers.origin || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-BidFlip-Key',
    });
    res.end();
    return;
  }

  /* SSE real-time stream (capped per IP & total) */
  if (p === '/api/events') {
    const xfIp = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ip = xfIp || req.socket.remoteAddress || 'unknown';
    let ipCount = 0;
    for (const c of sseClients) if (c.ip === ip) ipCount++;
    if (sseClients.size >= MAX_SSE_TOTAL || ipCount >= MAX_SSE_PER_IP) {
      res.writeHead(429, SEC_HEADERS);
      res.end('Too many connections');
      return;
    }
    const playerId = u.searchParams.get('playerId') || null;
    const reqJoinUrl = resolveJoinUrl(req);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      ...SEC_HEADERS,
    });
    const client = { res, playerId, ip, joinUrl: reqJoinUrl };
    sseClients.add(client);
    res.write(`data: ${JSON.stringify(buildPublicState(playerId, reqJoinUrl))}\n\n`);
    req.on('close', () => sseClients.delete(client));
    return;
  }

  /* REST API */
  if (p === '/api/state' && req.method === 'GET') {
    return json(res, 200, buildPublicState(u.searchParams.get('playerId') || null, resolveJoinUrl(req)));
  }

  if (p === '/api/join' && req.method === 'POST') {
    const body = await readBody(req);
    const name = String(body.name || '').trim().slice(0, 18);
    if (!name) return json(res, 400, { error: 'Name required' });

    // Reconnect existing player by id or name in lobby
    if (body.playerId) {
      const existing = state.players.find(pl => pl.id === body.playerId);
      if (existing) return json(res, 200, { player: existing, state: buildPublicState(existing.id) });
    }
    if (state.phase !== 'lobby') {
      const byName = state.players.find(pl => pl.name.toLowerCase() === name.toLowerCase() && !pl.isBot);
      if (byName) return json(res, 200, { player: byName, state: buildPublicState(byName.id) });
      return json(res, 409, { error: 'Game already in progress' });
    }

    if (state.players.length >= MAX_PLAYERS) {
      return json(res, 409, { error: 'Lobby is full (max 25 players)' });
    }
    const id = crypto.randomBytes(6).toString('hex');
    const avatar = nextFreeSymbol(body.avatar);
    const color = AVATAR_COLORS[state.players.length % AVATAR_COLORS.length];
    const player = { id, name, avatar, color, budget: state.config.startingBudget, isBot: false, inventory: [], stats: { totalBids: 0, liveRaises: 0, top3Count: 0, passes: 0 } };
    state.players.push(player);
    broadcast();
    return json(res, 200, { player, state: buildPublicState(id) });
  }

  if (p === '/api/bid-blind' && req.method === 'POST') {
    const body = await readBody(req);
    if (state.phase !== 'blind') return json(res, 400, { error: 'Not in blind bid phase' });
    const player = state.players.find(pl => pl.id === body.playerId);
    if (!player) return json(res, 404, { error: 'Player not found' });
    const amount = Math.floor(Number(body.amount));
    if (!Number.isFinite(amount) || amount < 0 || amount > player.budget) {
      return json(res, 400, { error: 'Invalid bid amount' });
    }
    state.blindBids[player.id] = { amount, ts: Date.now() };
    broadcast();
    checkAllBlindBidsIn();
    return json(res, 200, { ok: true, amount });
  }

  if (p === '/api/bid-live' && req.method === 'POST') {
    const body = await readBody(req);
    const result = placeLiveBid(body.playerId, Number(body.delta));
    if (result.error) return json(res, 400, result);
    return json(res, 200, result);
  }

  if (p === '/api/host/config' && req.method === 'POST') {
    if (state.phase !== 'lobby') return json(res, 400, { error: 'Only in lobby' });
    const body = await readBody(req);
    if (body.startingBudget) {
      const b = Math.max(100, Math.min(10000, Math.round(Number(body.startingBudget))));
      state.config.startingBudget = b;
      state.players.forEach(pl => { pl.budget = b; });
    }
    if (body.roundCount) {
      const total = Math.max(3, getProductCounts().active);
      state.config.roundCount = Math.max(3, Math.min(Math.min(30, total), Math.round(Number(body.roundCount))));
    }
    broadcast();
    return json(res, 200, { ok: true });
  }

  if (p === '/api/host/add-bots' && req.method === 'POST') {
    if (state.phase !== 'lobby') return json(res, 400, { error: 'Only in lobby' });
    const botNames = ['Lena', 'Marco', 'Priya', 'Lukas', 'Sofia'];
    for (const bn of botNames) {
      if (state.players.some(pl => pl.name === bn)) continue;
      state.players.push({
        id: 'bot_' + bn.toLowerCase(),
        name: bn,
        avatar: nextFreeSymbol(),
        color: AVATAR_COLORS[state.players.length % AVATAR_COLORS.length],
        budget: state.config.startingBudget,
        isBot: true,
        inventory: [],
        stats: { totalBids: 0, liveRaises: 0, top3Count: 0, passes: 0 },
      });
    }
    broadcast();
    return json(res, 200, { ok: true, count: state.players.length });
  }

  if (p === '/api/host/next' && req.method === 'POST') {
    const resObj = advanceHost();
    if (resObj.error) return json(res, 400, resObj);
    return json(res, 200, resObj);
  }

  if (p === '/api/host/reset' && req.method === 'POST') {
    clearTimers();
    state = createInitialState();
    broadcast();
    return json(res, 200, { ok: true });
  }

  /* Curator / Backlog SQLite API */
  if (p === '/api/curator/products' && req.method === 'GET') {
    const q = String(u.searchParams.get('q') || '').trim();
    const limit = Math.min(200, Math.max(20, Number(u.searchParams.get('limit')) || 60));
    return json(res, 200, {
      counts: getProductCounts(),
      products: getAllProducts({ limit, search: q }),
      history: getMatchHistory(10),
      bookmarkletKey: BOOKMARKLET_KEY,
    });
  }
  if (p === '/api/curator/products' && req.method === 'POST') {
    const origin = req.headers.origin || '';
    const selfOrigin = req.headers.host ? `${getReqProto(req)}://${req.headers.host}` : '';
    const isCrossOrigin = origin
      && origin !== selfOrigin
      && !origin.startsWith(`http://localhost:${PORT}`)
      && !origin.startsWith(`http://127.0.0.1:${PORT}`)
      && !origin.startsWith(`http://${LAN_IP}:${PORT}`);
    const corsHdr = isCrossOrigin ? { 'Access-Control-Allow-Origin': origin } : {};
    if (isCrossOrigin && req.headers['x-bidflip-key'] !== BOOKMARKLET_KEY) {
      return json(res, 403, { error: 'Invalid bookmarklet key' }, corsHdr);
    }
    const body = await readBody(req);
    const id = body.id || 'custom_' + crypto.randomBytes(4).toString('hex');
    const safeImg = /^https?:\/\/[^\s"'<>]+$/i.test(String(body.image || '').trim()) ? String(body.image).trim() : '';
    const saved = upsertProduct({
      id,
      brand: body.brand || '',
      category: body.category || 'custom',
      image: safeImg,
      accent: body.accent || '#f59e0b',
      marketValue: Number(body.marketValue) || 50,
      source: body.source || 'curator',
      active: body.active !== false,
      de: { title: body.titleDe || body.title || 'Neues Produkt', specs: body.specsDe || body.specs || [] },
      en: { title: body.titleEn || body.title || 'New Product', specs: body.specsEn || body.specs || [] },
    });
    return json(res, 200, { ok: true, product: saved }, corsHdr);
  }
  if (p === '/api/curator/export' && req.method === 'GET') {
    const all = getAllProducts();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="bidflip-products.json"',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(all));
    return;
  }
  if (p === '/api/curator/toggle' && req.method === 'POST') {
    const body = await readBody(req);
    const updated = toggleProductActive(body.id, Boolean(body.active));
    return json(res, 200, { ok: true, product: updated });
  }
  if (p === '/api/curator/delete' && req.method === 'POST') {
    const body = await readBody(req);
    deleteProduct(body.id);
    return json(res, 200, { ok: true });
  }

  /* Static routes */
  let rel = p === '/' || p === '/tv' || p === '/host'
    ? 'tv.html'
    : p === '/play' || p === '/player'
      ? 'play.html'
      : p === '/curator' || p === '/backlog'
        ? 'curator.html'
        : p.replace(/^\/+/, '');

  const filePath = path.resolve(PUBLIC_DIR, rel);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, SEC_HEADERS);
    res.end('Forbidden');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, SEC_HEADERS);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', ...SEC_HEADERS };
    if (ext === '.html') {
      headers['Content-Security-Policy'] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:; connect-src 'self'; frame-ancestors 'none'";
    }
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`BidFlip TV Host:    http://localhost:${PORT}/tv`);
  console.log(`BidFlip Phone Join: ${PUBLIC_URL ? `${PUBLIC_URL}/play` : `http://${LAN_IP}:${PORT}/play`}`);
});

function shutdown() {
  clearTimers();
  for (const client of sseClients) {
    try { client.res.end(); } catch {}
  }
  sseClients.clear();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
