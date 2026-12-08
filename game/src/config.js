// Street Cup Soccer: tuning constants and team definitions.
// All original content: no commercial names, art or music are used.

export const PITCH = {
  width: 960,
  height: 600,
  margin: 46,
  goalDepth: 26,
  goalMouth: 150,
};

export const MATCH_SECONDS = 90;
export const PLAYER_RADIUS = 13;
export const BALL_RADIUS = 8;

export const PHYSICS = {
  playerAccel: 0.55,
  playerMaxSpeed: 3.1,
  sprintMaxSpeed: 4.5,
  playerFriction: 0.82,
  ballFriction: 0.985,
  ballBounce: 0.62,
  dribbleSpeed: 2.4,
  shootPower: 12.5,
  passPower: 7.5,
  stealRadius: 22,
};

export const STAMINA = {
  max: 100,
  sprintDrain: 0.9,
  regen: 0.45,
  minToSprint: 12,
};

export const HOME_TEAM = {
  key: 'home',
  name: 'Harbor Blues',
  short: 'HAR',
  color: '#2563eb',
  dark: '#1e40af',
  trim: '#ffffff',
};

export const AWAY_TEAM = {
  key: 'away',
  name: 'Ember Reds',
  short: 'EMB',
  color: '#dc2626',
  dark: '#991b1b',
  trim: '#ffffff',
};

// Formation: [x fraction of half-pitch, y fraction of pitch height], x measured from own goal.
export const FORMATION = [
  { role: 'GK', x: 0.06, y: 0.5, num: 1 },
  { role: 'DF', x: 0.26, y: 0.28, num: 2 },
  { role: 'DF', x: 0.26, y: 0.72, num: 3 },
  { role: 'FW', x: 0.52, y: 0.32, num: 7 },
  { role: 'FW', x: 0.52, y: 0.68, num: 9 },
];

export const COLORS = {
  pitchA: '#3d9b4f',
  pitchB: '#358a45',
  line: 'rgba(255,255,255,0.85)',
  board: 'rgba(8,20,12,0.88)',
  boardText: '#ffffff',
  accent: '#facc15',
};
