'use strict';
const HOME = 'https://universal-gaming.github.io/Project-Extinction-/';
function allowed(url) {
  try {
    const u = new URL(url), h = u.hostname;
    return u.protocol === 'https:' && !u.username && !u.password && !u.port &&
      (h === 'universalgaming.us' || h.endsWith('.universalgaming.us') || h === 'universal-gaming.github.io');
  } catch { return false; }
}
function isMapUrl(url) {
  try {
    const u = new URL(url);
    return allowed(url) && u.hostname === 'universal-gaming.github.io' &&
      u.pathname.toLowerCase().startsWith('/ugn-project-extintion-map/');
  } catch { return false; }
}
module.exports = { HOME, allowed, isMapUrl };
