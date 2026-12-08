// Canvas rendering: pitch, goals, players, ball, scoreboard and overlays.
// The scoreboard and clock are drawn on the canvas so screenshots show them.

import { PITCH, COLORS, HOME_TEAM, AWAY_TEAM } from './config.js';
import { pitchBounds, controlledPlayer, formatClock } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, offsetX: 0, offsetY: 0, width: 0, height: 0 };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const worldW = PITCH.margin * 2 + PITCH.width + 90;
    const worldH = PITCH.margin * 2 + PITCH.height + 70;
    const scale = Math.min(w / worldW, h / worldH) * dpr;
    view.scale = scale;
    view.offsetX = (canvas.width - worldW * scale) / 2;
    view.offsetY = (canvas.height - worldH * scale) / 2;
    view.width = w;
    view.height = h;
    view.dpr = dpr;
  }

  function toWorld(cssX, cssY) {
    const dpr = view.dpr || 1;
    return {
      x: (cssX * dpr - view.offsetX) / view.scale,
      y: (cssY * dpr - view.offsetY) / view.scale,
    };
  }

  function drawPitch() {
    const b = pitchBounds();
    // Outer surround.
    ctx.fillStyle = '#1d5c2e';
    ctx.fillRect(0, 0, PITCH.margin * 2 + PITCH.width + 90, PITCH.margin * 2 + PITCH.height + 70);
    // Mowing stripes.
    const stripes = 10;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? COLORS.pitchA : COLORS.pitchB;
      ctx.fillRect(b.left + (i * PITCH.width) / stripes, b.top, PITCH.width / stripes, PITCH.height);
    }
    // Goals (behind the lines).
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(b.left - PITCH.goalDepth, b.goalTop, PITCH.goalDepth, b.goalBottom - b.goalTop);
    ctx.fillRect(b.right, b.goalTop, PITCH.goalDepth, b.goalBottom - b.goalTop);
    ctx.strokeStyle = 'rgba(30,60,40,0.5)';
    ctx.lineWidth = 1;
    for (let x = b.left - PITCH.goalDepth; x < b.left; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, b.goalTop);
      ctx.lineTo(x, b.goalBottom);
      ctx.stroke();
    }
    for (let x = b.right; x < b.right + PITCH.goalDepth; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, b.goalTop);
      ctx.lineTo(x, b.goalBottom);
      ctx.stroke();
    }
    // Line markings.
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 3;
    ctx.strokeRect(b.left, b.top, PITCH.width, PITCH.height);
    ctx.beginPath();
    ctx.moveTo(b.centerX, b.top);
    ctx.lineTo(b.centerX, b.bottom);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.centerX, b.centerY, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.line;
    ctx.beginPath();
    ctx.arc(b.centerX, b.centerY, 5, 0, Math.PI * 2);
    ctx.fill();
    // Penalty boxes.
    ctx.strokeRect(b.left, b.centerY - 105, 110, 210);
    ctx.strokeRect(b.right - 110, b.centerY - 105, 110, 210);
    ctx.strokeRect(b.left, b.centerY - 55, 48, 110);
    ctx.strokeRect(b.right - 48, b.centerY - 55, 48, 110);
    // Penalty spots and corner arcs.
    ctx.beginPath();
    ctx.arc(b.left + 78, b.centerY, 4, 0, Math.PI * 2);
    ctx.arc(b.right - 78, b.centerY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    for (const [cx, cy, a0] of [
      [b.left, b.top, 0],
      [b.right, b.top, Math.PI / 2],
      [b.right, b.bottom, Math.PI],
      [b.left, b.bottom, -Math.PI / 2],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 14, a0, a0 + Math.PI / 2);
      ctx.stroke();
    }
  }

  function drawBall(match) {
    const ball = match.ball;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(ball.x + 3, ball.y + 4, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rotating pentagon mark so the ball reads at speed.
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(ball.spin) * 3, ball.y + Math.sin(ball.spin) * 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayers(match) {
    const controlled = controlledPlayer(match);
    for (const p of match.players) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(p.x + 2, p.y + 4, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.team.color;
      ctx.strokeStyle = p.team.trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (p.role === 'GK') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#713f12';
        ctx.stroke();
        ctx.fillStyle = '#713f12';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y + 0.5);
      if (p === controlled) {
        ctx.strokeStyle = COLORS.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
        ctx.stroke();
        // Stamina bar above the controlled player.
        const w = 34;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(p.x - w / 2, p.y - 30, w, 5);
        ctx.fillStyle = p.stamina > 30 ? '#4ade80' : '#f87171';
        ctx.fillRect(p.x - w / 2, p.y - 30, (w * p.stamina) / 100, 5);
      }
      if (p.hasBall) {
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 21, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawScoreboard(match) {
    const b = pitchBounds();
    const w = 430;
    const h = 34;
    const x = b.centerX - w / 2;
    const y = 4;
    ctx.fillStyle = COLORS.board;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.boardText;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `${HOME_TEAM.short} ${match.scoreHome}  :  ${match.scoreAway} ${AWAY_TEAM.short}`,
      b.centerX - 62,
      y + h / 2 + 1,
    );
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 17px system-ui, monospace';
    ctx.fillText(formatClock(match.clock), b.centerX + 168, y + h / 2 + 1);
  }

  function drawHelp() {
    const b = pitchBounds();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(
      'Move: WASD / Arrows    Shoot: Space    Pass: Click a teammate direction    Sprint: Shift    Pause: P    Restart: R    Sound: M',
      b.centerX,
      b.bottom + 34,
    );
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(
      'You are Harbor Blues (blue, attacking right). First to lead when the clock hits 00:00 wins.',
      b.centerX,
      b.bottom + 54,
    );
  }

  function banner(text, subtext) {
    const b = pitchBounds();
    ctx.fillStyle = 'rgba(8,20,12,0.72)';
    ctx.fillRect(b.left, b.centerY - 58, PITCH.width, 116);
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, b.centerX, b.centerY - 12);
    if (subtext) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(subtext, b.centerX, b.centerY + 32);
    }
  }

  function drawTitle(match) {
    const b = pitchBounds();
    ctx.fillStyle = 'rgba(6,18,10,0.66)';
    ctx.fillRect(0, 0, PITCH.margin * 2 + PITCH.width + 90, PITCH.margin * 2 + PITCH.height + 70);
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STREET CUP SOCCER', b.centerX, b.centerY - 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Harbor Blues  vs  Ember Reds  ·  5-a-side  ·  90 seconds', b.centerX, b.centerY - 30);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('Press Enter or click to kick off', b.centerX, b.centerY + 16);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('WASD / Arrows move · Space shoot · Click pass · Shift sprint · P pause', b.centerX, b.centerY + 48);
  }

  function drawFullTime(match, records) {
    const b = pitchBounds();
    ctx.fillStyle = 'rgba(6,18,10,0.78)';
    ctx.fillRect(0, 0, PITCH.margin * 2 + PITCH.width + 90, PITCH.margin * 2 + PITCH.height + 70);
    const result = match.scoreHome > match.scoreAway
      ? 'YOU WIN!'
      : match.scoreHome < match.scoreAway
        ? 'EMBER REDS WIN'
        : 'DRAW';
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 58px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FULL TIME', b.centerX, b.centerY - 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(`${HOME_TEAM.name} ${match.scoreHome} - ${match.scoreAway} ${AWAY_TEAM.name}`, b.centerX, b.centerY - 34);
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillStyle = result === 'YOU WIN!' ? '#4ade80' : '#ffffff';
    ctx.fillText(result, b.centerX, b.centerY + 12);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(
      `Shots ${match.shotsHome} - ${match.shotsAway}   Passes ${match.passes}   Season: ${records.wins} wins in ${records.played} matches`,
      b.centerX,
      b.centerY + 52,
    );
    ctx.fillStyle = COLORS.accent;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Press R to play again', b.centerX, b.centerY + 92);
  }

  function draw(match, records) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX, view.offsetY);
    drawPitch();
    drawPlayers(match);
    drawBall(match);
    drawScoreboard(match);
    drawHelp();
    if (match.phase === 'title') drawTitle(match);
    if (match.phase === 'goal') {
      const scorer = match.goalScorer === HOME_TEAM ? HOME_TEAM.name : AWAY_TEAM.name;
      banner('GOAL!', `${scorer} score  ·  ${match.scoreHome} - ${match.scoreAway}`);
    }
    if (match.phase === 'paused') banner('PAUSED', 'Press P to resume');
    if (match.phase === 'fulltime') drawFullTime(match, records);
  }

  return { resize, draw, toWorld, view };
}
