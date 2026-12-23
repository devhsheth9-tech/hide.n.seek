// Rules shared by the game in the browser and the party server.
export const COUNT = 45;          // seconds to hide
export const HALF = 40;           // the world is this far from the middle to each edge, in metres
export const SEEK_ALONE = 150;    // seconds to seek, on one device
export const SEEK_PARTY = 180;    // seconds to seek, in an online party
export const STILL = 5;           // seconds in one place before a hider is marked
export const STILL_R = 2.5;       // how far counts as moving to a new place
export const REACH = 6;           // how far the seeker can catch
export const POWER_EVERY = 20;    // the seeker gets something
export const CURSE_EVERY = 15;    // every hider might get something bad
export const LUCKY = 0.35;        // chance a hider gets nothing
export const SETTINGS = ['jungle', 'snow', 'toys', 'market', 'reef'];

// n: name, t: seconds it lasts, good: does it help the seeker, d: what it does
export const POWERS = {
  boots: { n: 'Speed boots', t: 8, good: true, d: 'You run much faster' },
  xray: { n: 'X-ray goggles', t: 4, good: true, d: 'Everyone shows through walls' },
  net: { n: 'Net launcher', t: 10, good: true, d: 'Catch from far away' },
  freeze: { n: 'Freeze blaster', t: 5, good: true, d: 'Hiders near you are frozen' },
  lead: { n: 'Lead boots', t: 6, good: false, d: 'You can only plod' },
  fog: { n: 'Fog machine', t: 8, good: false, d: 'It went off in your face' },
  dizzy: { n: 'Dizzy hammer', t: 6, good: false, d: 'Left is right, forward is back' },
  butter: { n: 'Butter gloves', t: 5, good: false, d: 'You can\'t catch anyone' },
};
export const CURSES = {
  squeak: { n: 'Squeaky shoes', t: 8, d: 'The seeker knows where you are' },
  heavy: { n: 'Heavy feet', t: 12, d: 'You run at half speed' },
  glow: { n: 'Glow paint', t: 10, d: 'You shine through walls' },
  head: { n: 'Big head', t: 15, d: 'Much harder to hide' },
  gum: { n: 'Sticky gum', t: 5, d: 'You\'re stuck to the floor' },
  knees: { n: 'Stiff knees', t: 15, d: 'You can\'t duck' },
};
export const SWAP = 3;            // seconds before a caught player can start seeking
export const FREEZE_R = 14;
export const NET_REACH = 14;

const one = (o) => Object.keys(o)[Math.floor(Math.random() * Object.keys(o).length)];
export const rollPower = () => {
  const good = Math.random() < 0.5;
  return one(Object.fromEntries(Object.entries(POWERS).filter(([, p]) => p.good === good)));
};
export const rollCurse = () => (Math.random() < LUCKY ? null : one(CURSES));

// What others see on a hider, packed into one number.
export const FLAG = { mark: 1, out: 2, shine: 4, head: 8, frozen: 16, away: 32 };

// Follows how long someone has stayed in one place. a: {x, z, t}. Returns true once they are marked.
export const stay = (a, p, dt, stuck) => {
  if (a.x === undefined || Math.hypot(p.x - a.x, p.z - a.z) > STILL_R) { a.x = p.x; a.z = p.z; a.t = 0; }
  else if (!stuck) a.t += dt;
  return a.t >= STILL;
};
