// Screenshot poses: ?shot=kickoff|play|goal|end&seed=N renders one frozen,
// deterministic frame of the real game for screenshots/. The poses only set
// match state through the same fields the live game uses.

import { pitchBounds } from './world.js';
import { HOME_TEAM, AWAY_TEAM, PITCH } from './config.js';

export function poseShot(match, name, seed) {
  const b = pitchBounds();
  const random = match.random;
  void seed;
  if (name === 'kickoff') {
    match.phase = 'title';
    match.scoreHome = 0;
    match.scoreAway = 0;
    match.clock = 90;
    match.ball.x = b.centerX;
    match.ball.y = b.centerY;
    match.ball.vx = 0;
    match.ball.vy = 0;
    for (const p of match.players) {
      p.x = p.homeX;
      p.y = p.homeY;
      p.vx = 0;
      p.vy = 0;
      p.hasBall = false;
    }
    match.controlledIndex = 3;
  } else if (name === 'play') {
    match.phase = 'play';
    match.scoreHome = 1;
    match.scoreAway = 0;
    match.clock = 47;
    match.shotsHome = 4;
    match.shotsAway = 2;
    match.passes = 9;
    // Ball at the edge of the red box, blue forward dribbling in, reds closing.
    match.ball.x = b.right - 170;
    match.ball.y = b.centerY - 18;
    match.ball.vx = 2;
    match.ball.vy = 0.5;
    const blue = match.players.filter((p) => p.team === HOME_TEAM);
    const red = match.players.filter((p) => p.team === AWAY_TEAM);
    blue[3].x = b.right - 205;
    blue[3].y = b.centerY - 30;
    blue[3].hasBall = true;
    blue[4].x = b.right - 260;
    blue[4].y = b.centerY + 90;
    blue[1].x = b.centerX + 120;
    blue[1].y = b.centerY - 130;
    blue[2].x = b.centerX + 60;
    blue[2].y = b.centerY + 140;
    blue[0].x = b.left + 30;
    blue[0].y = b.centerY + 20;
    red[0].x = b.right - 26;
    red[0].y = b.centerY - 6;
    red[1].x = b.right - 140;
    red[1].y = b.centerY - 80;
    red[2].x = b.right - 120;
    red[2].y = b.centerY + 70;
    red[3].x = b.right - 300;
    red[3].y = b.centerY - 60;
    red[4].x = b.centerX + 200;
    red[4].y = b.centerY + 40;
    match.controlledIndex = match.players.indexOf(blue[3]);
    void random;
  } else if (name === 'goal') {
    match.phase = 'goal';
    match.phaseTime = 0.8;
    match.scoreHome = 2;
    match.scoreAway = 1;
    match.clock = 31;
    match.shotsHome = 7;
    match.shotsAway = 3;
    match.goalScorer = HOME_TEAM;
    // Ball just inside the red goal, scorer wheeling away, keeper beaten.
    match.ball.x = b.right + 10;
    match.ball.y = b.centerY + 12;
    match.ball.vx = 0;
    match.ball.vy = 0;
    const blue = match.players.filter((p) => p.team === HOME_TEAM);
    const red = match.players.filter((p) => p.team === AWAY_TEAM);
    blue[3].x = b.right - 120;
    blue[3].y = b.centerY + 40;
    blue[4].x = b.right - 220;
    blue[4].y = b.centerY - 90;
    red[0].x = b.right - 30;
    red[0].y = b.centerY + 60;
    red[1].x = b.right - 90;
    red[1].y = b.centerY - 70;
    match.controlledIndex = match.players.indexOf(blue[3]);
  } else if (name === 'end') {
    match.phase = 'fulltime';
    match.scoreHome = 3;
    match.scoreAway = 2;
    match.clock = 0;
    match.shotsHome = 9;
    match.shotsAway = 6;
    match.passes = 21;
    match.ball.x = b.centerX;
    match.ball.y = b.centerY;
  }
}

export function shotNames() {
  return ['kickoff', 'play', 'goal', 'end'];
}

export function describeShot(name) {
  return {
    kickoff: 'Kick-off: both teams in formation, 90:00 on the clock',
    play: 'Open play: Harbor Blues attack the Ember Reds goal, 1-0, 00:47 left',
    goal: 'GOAL! Harbor Blues make it 2-1 with 00:31 left',
    end: 'Full time: Harbor Blues win 3-2',
  }[name] ?? name;
}

export { PITCH, HOME_TEAM, AWAY_TEAM };
