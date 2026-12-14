//#extend -xrSceneHit -xrSticks
// The default headset parts (tools/engine/defaults/e5_xr.js, its later changes reaching this story), and a way into the
// streets in explore mode (the page's own is in engine/e4_explore.js: cityApi, cityGoTo, cityMove):
//   - the scene grows to life size as the view comes into the streets (xrSize: a figure about as tall as you, the eye
//     1.4 m over the street at the city set's street views), and is the usual floating city further out
//   - the ray meets the city itself, not only the ball round the view's middle (xrSceneHit): its dot shows where you
//     would stand, and the trigger pulled and let go there without dragging takes you there (xrClick)
//   - in the streets the thumbsticks walk (forward and back) and turn (left and right) in place of spinning and zooming
//     the scene (xrSticks says no there; xrStand, read each frame as the scene is placed, does the walking). The shell's
//     own walking (its setting: the sticks move you through the room) goes first, as everywhere
// the scene's scale at view distance d (as the shared law, xrPlace's), rising to life size from d 0.12 to 0.05 (xrPlace
// holds d at 0.05 or more: the city's street views, at 0.012, are there)
function xrSize(d) {
  const base = XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), life = 1.4 / (0.27 * CITY_K);
  const w = clamp((0.12 - d) / 0.07, 0, 1), s = w * w * (3 - 2 * w);
  return Math.exp(Math.log(base) + (Math.log(life) - Math.log(base)) * s);
}
// what the ray meets: the city (explore mode), else the ball round the view's middle (xrBallHit); a hit on the city keeps
// the map point it stands for (city: [x, z], model units). One hit object per controller, filled in place each frame
// With the elite network out, the ray picks its people (xrBallHit: pickWith, their points in the network set's frame,
// XR_PICK_SET); on the Great Palace the hit carries the palace's pick (its tip; the trigger opens the network)
const XR_PICK_SET = 'elites';
const _cxInv = new THREE.Matrix4(), _cxo = new THREE.Vector3(), _cxd = new THREE.Vector3(), _cxa = [0, 0, 0], _cxb = [0, 0, 0], _cxPal = { kind: 'palace', x: 0, z: 0 };
function xrSceneHit(c) {
  const A = APP.mode === 'explore' && !X.net ? cityApi() : null, g = A && GL.sets.city.group;
  if (g && g.visible) {
    _cxInv.copy(g.matrixWorld).invert();
    _cxo.copy(c.o).applyMatrix4(_cxInv).toArray(_cxa); _cxd.copy(c.d).transformDirection(_cxInv).toArray(_cxb);
    const h = A.hitRay(_cxa, _cxb);
    if (h) {
      const H = c.cityHit || (c.cityHit = { kind: 'globe', i: -1, pk: null, point: new THREE.Vector3(), city: [0, 0] });
      H.point.set(h[0] * CITY_K, h[1] * CITY_K, h[2] * CITY_K).applyMatrix4(g.matrixWorld);
      H.city[0] = h[0]; H.city[1] = h[2];
      H.pk = !A.inStreet(orbit.cur) && A.palaceAt(h[0], h[2]) ? _cxPal : null;
      return H;
    }
  }
  return xrBallHit(c);
}
// the trigger let go on the city without dragging: stand there (else what it was on is clicked, as by default)
function xrClick(c, p) {
  const h = c.hover;
  if (APP.mode === 'explore' && h && h.city && h.pk && h.pk.kind === 'palace') { buzz(c, 0.6, 40); choosePick(h.pk); return; }
  if (APP.mode === 'explore' && h && h.city && cityGoTo(h.city[0], h.city[1])) { buzz(c, 0.5, 30); return; }
  if (p.pk) { buzz(c); xrClickPick(p.pk); }
}
// whether the view stands in the streets now (explore mode)
function cityInStreet() { const A = APP.mode === 'explore' ? cityApi() : null; return !!A && A.inStreet(orbit.cur); }
// the thumbsticks spin and zoom the scene, but not in the streets (there they walk: xrStand)
function xrSticks() { return !cityInStreet(); }
// each frame as the scene is placed: in the streets, either thumbstick walks forward and back (1.2 model units a second
// at a full push, a figure's four heights) and turns left and right (50 degrees a second); never a pose of its own (false)
function xrStand(dt) {
  if (!dt || xrWalking() || !cityInStreet()) return false;
  for (let i = 0; i < XR.ctrls.length; i++) {
    const c = XR.ctrls[i], gp = c.src && !c.src.hand && c.src.gamepad;
    if (!gp || c.press || c.grab || gp.axes.length < 4) continue;
    const y = holdDz(gp.axes[3]), x = holdDz(gp.axes[2]);
    if (y || x) cityMove(-y * 1.2 * dt, 0, -x * 50 * dt);
  }
  return false;
}
