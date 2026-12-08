// Match state, ball physics, player movement and team AI.
// Home (blue) attacks right, away (red) attacks left. One match lasts
// MATCH_SECONDS; goals, kickoffs, stamina and full time live here.

import {
  PITCH,
  MATCH_SECONDS,
  PLAYER_RADIUS,
  BALL_RADIUS,
  PHYSICS,
  STAMINA,
  HOME_TEAM,
  AWAY_TEAM,
  FORMATION,
} from './config.js';
import { makeRandom } from './random.js';

export function pitchBounds() {
  const m = PITCH.margin;
  return {
    left: m,
    right: m + PITCH.width,
    top: m,
    bottom: m + PITCH.height,
    centerX: m + PITCH.width / 2,
    centerY: m + PITCH.height / 2,
    goalTop: m + (PITCH.height - PITCH.goalMouth) / 2,
    goalBottom: m + (PITCH.height + PITCH.goalMouth) / 2,
  };
}

function makePlayer(team, slot, side) {
  const b = pitchBounds();
  const x = side === 1
    ? b.left + slot.x * PITCH.width
    : b.right - slot.x * PITCH.width;
  const y = b.top + slot.y * PITCH.height;
  return {
    team, role: slot.role, num: slot.num,
    x, y, vx: 0, vy: 0,
    homeX: x, homeY: y,
    stamina: STAMINA.max,
    hasBall: false,
    kickCooldown: 0,
  };
}

export function createMatch(seed = 1) {
  const random = makeRandom(seed);
  const players = [];
  for (const slot of FORMATION) players.push(makePlayer(HOME_TEAM, slot, 1));
  for (const slot of FORMATION) players.push(makePlayer(AWAY_TEAM, slot, -1));
  const b = pitchBounds();
  return {
    random,
    players,
    ball: { x: b.centerX, y: b.centerY, vx: 0, vy: 0, spin: 0 },
    scoreHome: 0,
    scoreAway: 0,
    clock: MATCH_SECONDS,
    phase: 'title', // title | play | goal | paused | fulltime
    phaseTime: 0,
    goalScorer: null,
    controlledIndex: 3,
    shotsHome: 0,
    shotsAway: 0,
    passes: 0,
    message: '',
    messageTime: 0,
  };
}

export function controlledPlayer(match) {
  return match.players[match.controlledIndex];
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function nearestPlayer(match, team, x, y, exclude) {
  let best = null;
  let bestDist = Infinity;
  for (const p of match.players) {
    if (p.team !== team || p === exclude) continue;
    const d = distance(p.x, p.y, x, y);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

function moveToward(p, tx, ty, maxSpeed, accel) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) return;
  p.vx += (dx / d) * accel;
  p.vy += (dy / d) * accel;
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > maxSpeed) {
    p.vx = (p.vx / speed) * maxSpeed;
    p.vy = (p.vy / speed) * maxSpeed;
  }
}

function clampToPitch(p) {
  const b = pitchBounds();
  p.x = Math.max(b.left + PLAYER_RADIUS, Math.min(b.right - PLAYER_RADIUS, p.x));
  p.y = Math.max(b.top + PLAYER_RADIUS, Math.min(b.bottom - PLAYER_RADIUS, p.y));
}

function separatePlayers(match) {
  const ps = match.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = PLAYER_RADIUS * 2 - 2;
      if (d > 0 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }
}

// The ball sticks to a slow, close player (dribbling). A fast ball stays loose.
function updatePossession(match) {
  const ball = match.ball;
  const speed = Math.hypot(ball.vx, ball.vy);
  for (const p of match.players) {
    p.hasBall = false;
  }
  if (speed > 5) return null;
  let best = null;
  let bestDist = Infinity;
  for (const p of match.players) {
    const d = distance(p.x, p.y, ball.x, ball.y);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  if (best && bestDist < PLAYER_RADIUS + BALL_RADIUS + 4) {
    best.hasBall = true;
    return best;
  }
  return null;
}

export function shootBall(match, player, targetX, targetY, power) {
  const ball = match.ball;
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * power;
  ball.vy = (dy / d) * power;
  ball.spin = (match.random() - 0.5) * 0.3;
  player.hasBall = false;
  player.kickCooldown = 12;
  if (player.team === HOME_TEAM) match.shotsHome += 1;
  else match.shotsAway += 1;
}

export function passBall(match, player, targetX, targetY) {
  const mates = match.players.filter((p) => p.team === player.team && p !== player);
  if (mates.length === 0) return false;
  let best = null;
  let bestScore = -Infinity;
  for (const m of mates) {
    const dx = m.x - player.x;
    const dy = m.y - player.y;
    const d = Math.hypot(dx, dy) || 1;
    const tx = targetX - player.x;
    const ty = targetY - player.y;
    const td = Math.hypot(tx, ty) || 1;
    const align = (dx / d) * (tx / td) + (dy / d) * (ty / td);
    const score = align * 2 - d / 400;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  if (!best) return false;
  const lead = 26;
  const dx = best.x + best.vx * lead - match.ball.x;
  const dy = best.y + best.vy * lead - match.ball.y;
  const d = Math.hypot(dx, dy) || 1;
  match.ball.vx = (dx / d) * PHYSICS.passPower;
  match.ball.vy = (dy / d) * PHYSICS.passPower;
  player.hasBall = false;
  player.kickCooldown = 10;
  match.passes += 1;
  return true;
}

function updateBall(match) {
  const ball = match.ball;
  const b = pitchBounds();
  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= PHYSICS.ballFriction;
  ball.vy *= PHYSICS.ballFriction;
  ball.spin += Math.hypot(ball.vx, ball.vy) * 0.02;

  const inMouth = ball.y > b.goalTop && ball.y < b.goalBottom;
  // Goal detection: the ball crosses the goal line inside the mouth.
  if (ball.x < b.left - 4 && inMouth) return 'away';
  if (ball.x > b.right + 4 && inMouth) return 'home';
  // Walls: bounce everywhere except the goal mouths.
  if (ball.x < b.left + BALL_RADIUS && !inMouth) {
    ball.x = b.left + BALL_RADIUS;
    ball.vx = Math.abs(ball.vx) * PHYSICS.ballBounce;
  }
  if (ball.x > b.right - BALL_RADIUS && !inMouth) {
    ball.x = b.right - BALL_RADIUS;
    ball.vx = -Math.abs(ball.vx) * PHYSICS.ballBounce;
  }
  if (ball.y < b.top + BALL_RADIUS) {
    ball.y = b.top + BALL_RADIUS;
    ball.vy = Math.abs(ball.vy) * PHYSICS.ballBounce;
  }
  if (ball.y > b.bottom - BALL_RADIUS) {
    ball.y = b.bottom - BALL_RADIUS;
    ball.vy = -Math.abs(ball.vy) * PHYSICS.ballBounce;
  }
  // Behind the goal line but outside the mouth: keep the ball in play.
  if (ball.x < b.left - BALL_RADIUS) {
    ball.x = b.left - BALL_RADIUS;
    ball.vx = Math.abs(ball.vx) * PHYSICS.ballBounce;
  }
  if (ball.x > b.right + BALL_RADIUS) {
    ball.x = b.right + BALL_RADIUS;
    ball.vx = -Math.abs(ball.vx) * PHYSICS.ballBounce;
  }
  return null;
}

function resetKickoff(match, concedingTeam) {
  const b = pitchBounds();
  for (const p of match.players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0;
    p.vy = 0;
    p.hasBall = false;
  }
  match.ball.x = b.centerX;
  match.ball.y = b.centerY;
  match.ball.vx = 0;
  match.ball.vy = 0;
  // The team that conceded kicks off.
  const kickoffTeam = concedingTeam === HOME_TEAM ? AWAY_TEAM : HOME_TEAM;
  const kicker = match.players.find((p) => p.team === kickoffTeam && p.role === 'FW');
  if (kicker) {
    kicker.x = b.centerX - (kickoffTeam === HOME_TEAM ? 24 : -24);
    kicker.y = b.centerY;
  }
  match.controlledIndex = match.players.indexOf(
    match.players.find((p) => p.team === HOME_TEAM && p.role === 'FW'),
  );
}

function goalkeeperTarget(match, keeper) {
  const b = pitchBounds();
  const ball = match.ball;
  const ownGoalX = keeper.team === HOME_TEAM ? b.left : b.right;
  const toward = keeper.team === HOME_TEAM ? 1 : -1;
  const rush = Math.abs(ball.x - ownGoalX) < 190;
  const tx = ownGoalX + toward * (rush ? 52 : 26);
  const ty = Math.max(b.goalTop + 14, Math.min(b.goalBottom - 14, ball.y));
  return { x: tx, y: ty };
}

function updateAI(match, dt) {
  const ball = match.ball;
  const b = pitchBounds();
  const carrier = match.players.find((p) => p.hasBall);
  const controlled = controlledPlayer(match);

  for (const p of match.players) {
    if (p === controlled) continue;
    if (p.kickCooldown > 0) p.kickCooldown -= 1;
    const attackDir = p.team === HOME_TEAM ? 1 : -1;
    const oppGoalX = p.team === HOME_TEAM ? b.right : b.left;

    if (p.role === 'GK') {
      const t = goalkeeperTarget(match, p);
      moveToward(p, t.x, t.y, PHYSICS.playerMaxSpeed * 0.9, PHYSICS.playerAccel);
      continue;
    }

    if (carrier === p) {
      // Dribble at the goal, shoot when close, pass when pressed.
      const distGoal = Math.abs(oppGoalX - p.x);
      const nearOpponent = match.players.some(
        (o) => o.team !== p.team && distance(o.x, o.y, p.x, p.y) < 46,
      );
      if (distGoal < 210 && p.kickCooldown <= 0) {
        const aimY = b.centerY + (match.random() - 0.5) * (PITCH.goalMouth * 0.7);
        shootBall(match, p, oppGoalX, aimY, PHYSICS.shootPower);
      } else if (nearOpponent && match.random() < 0.02 && p.kickCooldown <= 0) {
        passBall(match, p, oppGoalX, b.centerY + (match.random() - 0.5) * 240);
      } else {
        moveToward(p, oppGoalX, b.centerY + (p.num % 2 === 0 ? -40 : 40), PHYSICS.dribbleSpeed, PHYSICS.playerAccel);
      }
      continue;
    }

    const isChaser = nearestPlayer(match, p.team, ball.x, ball.y) === p;
    if (!carrier || carrier.team !== p.team) {
      if (isChaser) {
        moveToward(p, ball.x, ball.y, PHYSICS.playerMaxSpeed, PHYSICS.playerAccel);
      } else {
        // Hold a shifted home position: press as a unit toward the ball.
        const shift = (ball.x - b.centerX) * 0.22 * attackDir;
        const shiftY = (ball.y - b.centerY) * 0.18;
        moveToward(p, p.homeX + shift, p.homeY + shiftY, PHYSICS.playerMaxSpeed * 0.75, PHYSICS.playerAccel * 0.7);
      }
    } else {
      // Teammate has the ball: offer a forward option.
      const forward = p.homeX + attackDir * 90;
      moveToward(p, forward, p.homeY + (ball.y - b.centerY) * 0.15, PHYSICS.playerMaxSpeed * 0.8, PHYSICS.playerAccel * 0.7);
    }
  }
}

function updateControlled(match, input, dt) {
  const p = controlledPlayer(match);
  if (p.kickCooldown > 0) p.kickCooldown -= 1;
  const move = input.moveVector();
  const wantSprint = input.sprinting() && p.stamina > STAMINA.minToSprint && (move.x !== 0 || move.y !== 0);
  const maxSpeed = wantSprint ? PHYSICS.sprintMaxSpeed : PHYSICS.playerMaxSpeed;
  if (wantSprint) p.stamina = Math.max(0, p.stamina - STAMINA.sprintDrain);
  else p.stamina = Math.min(STAMINA.max, p.stamina + STAMINA.regen);
  p.vx += move.x * PHYSICS.playerAccel;
  p.vy += move.y * PHYSICS.playerAccel;
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > maxSpeed) {
    p.vx = (p.vx / speed) * maxSpeed;
    p.vy = (p.vy / speed) * maxSpeed;
  }
}

function autoSwitch(match) {
  const carrier = match.players.find((p) => p.hasBall);
  if (!carrier || carrier.team !== HOME_TEAM) {
    const nearest = nearestPlayer(match, HOME_TEAM, match.ball.x, match.ball.y);
    if (nearest) match.controlledIndex = match.players.indexOf(nearest);
  }
}

// One fixed step of the match. Returns an event: 'goal-home' | 'goal-away' | 'fulltime' | null.
export function stepMatch(match, input, dt) {
  if (match.phase === 'goal') {
    match.phaseTime += dt;
    if (match.phaseTime > 2.2) {
      match.phase = 'play';
      match.phaseTime = 0;
    }
    return null;
  }
  if (match.phase !== 'play') return null;

  match.clock -= dt;
  if (match.clock <= 0) {
    match.clock = 0;
    match.phase = 'fulltime';
    match.phaseTime = 0;
    return 'fulltime';
  }

  updateControlled(match, input, dt);
  updateAI(match, dt);

  for (const p of match.players) {
    p.vx *= PHYSICS.playerFriction;
    p.vy *= PHYSICS.playerFriction;
    p.x += p.vx;
    p.y += p.vy;
    clampToPitch(p);
  }
  separatePlayers(match);

  const carrier = updatePossession(match);
  // Dribbling: the ball follows its carrier.
  if (carrier) {
    match.ball.x = carrier.x + carrier.vx * 2;
    match.ball.y = carrier.y + carrier.vy * 2;
    match.ball.vx = carrier.vx;
    match.ball.vy = carrier.vy;
  }
  if (carrier && carrier.team === HOME_TEAM && carrier !== controlledPlayer(match)) {
    match.controlledIndex = match.players.indexOf(carrier);
  } else if (!carrier) {
    autoSwitch(match);
  }

  // Controlled player actions.
  const controlled = controlledPlayer(match);
  if (controlled.hasBall && controlled.kickCooldown <= 0) {
    if (input.consumePressed(' ')) {
      const b = pitchBounds();
      const aimY = b.centerY + (match.random() - 0.5) * (PITCH.goalMouth * 0.8);
      shootBall(match, controlled, b.right, aimY, PHYSICS.shootPower);
    }
    const click = input.consumeClick();
    if (click) {
      const world = input.toWorld ? input.toWorld(click.x, click.y) : click;
      passBall(match, controlled, world.x, world.y);
    }
  } else {
    input.consumePressed(' ');
    input.consumeClick();
  }

  const goal = updateBall(match);
  if (goal === 'home') {
    match.scoreHome += 1;
    match.phase = 'goal';
    match.phaseTime = 0;
    match.goalScorer = HOME_TEAM;
    resetKickoff(match, AWAY_TEAM);
    return 'goal-home';
  }
  if (goal === 'away') {
    match.scoreAway += 1;
    match.phase = 'goal';
    match.phaseTime = 0;
    match.goalScorer = AWAY_TEAM;
    resetKickoff(match, HOME_TEAM);
    return 'goal-away';
  }
  return null;
}

export function startMatch(match) {
  match.phase = 'play';
  match.phaseTime = 0;
  match.clock = MATCH_SECONDS;
}

export function pauseMatch(match) {
  if (match.phase === 'play') match.phase = 'paused';
  else if (match.phase === 'paused') match.phase = 'play';
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function loadRecords() {
  try {
    const raw = localStorage.getItem('street-cup-records');
    if (!raw) return { played: 0, wins: 0, goalsFor: 0, goalsAgainst: 0 };
    return JSON.parse(raw);
  } catch {
    return { played: 0, wins: 0, goalsFor: 0, goalsAgainst: 0 };
  }
}

export function saveRecord(match) {
  try {
    const rec = loadRecords();
    rec.played += 1;
    rec.goalsFor += match.scoreHome;
    rec.goalsAgainst += match.scoreAway;
    if (match.scoreHome > match.scoreAway) rec.wins += 1;
    localStorage.setItem('street-cup-records', JSON.stringify(rec));
    return rec;
  } catch {
    return null;
  }
}
