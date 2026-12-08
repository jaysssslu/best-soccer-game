// Street Cup Soccer: entry point. Runs the match loop, wires input, audio,
// screenshots poses (?shot=) and the localStorage season record.

import { createMatch, stepMatch, startMatch, pauseMatch, formatClock, loadRecords, saveRecord } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { poseShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;

const match = createMatch(seed);
let records = loadRecords();
let savedFullTime = false;

renderer.resize();
window.addEventListener('resize', renderer.resize);
input.toWorld = (x, y) => renderer.toWorld(x, y);

if (shot) {
  poseShot(match, shot, seed);
  renderer.draw(match, records);
  // Frozen frame for the screenshot; nothing else to run.
} else {
  // Debug hook for automated play-testing (read-only inspection of state).
  if (params.get('debug')) {
    window.__streetCup = { match, startMatch, loadRecords };
  }
  audio.unlock();
  let last = performance.now();
  let announced = '';

  function announce(text) {
    if (text !== announced) {
      announced = text;
      status.textContent = text;
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (match.phase === 'title') {
      if (input.consumePressed('enter') || input.consumePressed(' ')) {
        audio.unlock();
        audio.playWhistle();
        startMatch(match);
      }
      const click = input.consumeClick();
      if (click) {
        audio.unlock();
        audio.playWhistle();
        startMatch(match);
      }
    }
    if (input.consumePressed('p') || input.consumePressed('escape')) {
      if (match.phase === 'play' || match.phase === 'paused') {
        audio.playClick();
        pauseMatch(match);
      }
    }
    if (input.consumePressed('m')) {
      audio.toggle();
    }
    if (input.consumePressed('r')) {
      if (match.phase === 'fulltime' || match.phase === 'play' || match.phase === 'paused') {
        const fresh = createMatch((seed + Date.now()) % 100000);
        Object.assign(match, fresh);
        savedFullTime = false;
        audio.playWhistle();
        startMatch(match);
      }
    }

    const before = match.phase;
    const event = stepMatch(match, input, dt);
    if (event === 'goal-home' || event === 'goal-away') {
      audio.playGoal();
      audio.playWhistle();
    }
    if (event === 'fulltime') {
      audio.playWhistle();
      if (!savedFullTime) {
        records = saveRecord(match) ?? records;
        savedFullTime = true;
      }
    }
    if (before === 'goal' && match.phase === 'play') {
      audio.playWhistle();
    }

    renderer.draw(match, records);
    announce(
      match.phase === 'title'
        ? 'Street Cup Soccer. Press Enter to kick off.'
        : match.phase === 'fulltime'
          ? `Full time. Harbor Blues ${match.scoreHome}, Ember Reds ${match.scoreAway}. Press R to play again.`
          : `Harbor Blues ${match.scoreHome}, Ember Reds ${match.scoreAway}, ${formatClock(match.clock)} left.`,
    );
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
