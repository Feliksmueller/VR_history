//#extend -sigMainS -drawMainFoot -drawFootX
// The default panel (tools/engine/defaults/e6_panels.js, its later changes reaching this story) with the story's own:
// - drawPlot: the Failure and Attack tabs' rows are made as the story runs (robRows, e4_explore.js), so the build, which
//   reads the rows written in PANES, never sees their plot row and adds no part to draw it in a headset (the page's
//   plotHtml is taken by hand in e4_explore.js for the same reason). Without it the headset's panel threw "drawPlot is
//   not defined" on those tabs.
// - the Names button (NAMES_XR, e4_explore.js: large, small, off) under the story and in explore's footer, so the place
//   names can be made smaller or put away wherever they pop up (the owner's word, 14 December 2026): the default's
//   drawMainFoot and drawFootX dropped above and written here with it, and the panels' signatures carrying its state
//   (sigMainS, sigFootX) so a press draws them again.
//#use drawPlot
// the hint names what the grip carries
const XR_CARRY = 'the globe';
const namesLabel = () => 'Names: ' + NAMES_XR.m;
// the story's own part of the main panel's signature (sigMain): the Names button's state
const sigMainS = () => NAMES_XR.m;
// explore's footer signature (sigFoot, after its 'x'): the default's turn, and the Names button's state
const sigFootX = () => X.turn + NAMES_XR.m;
// under the story: the line, the hint and, at its right, the Names button (the default's, with one language, and the button)
function drawMainFoot(ctx, P, story) {
  if (!story) return;
  const bw = 200;
  ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
  textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, P.w - 88 - bw - 20, 22, 30, VC.faint);
  vButton(ctx, P, 'names', P.w - 44 - bw, P.h - 82, bw, 56, namesLabel(), namesNext, { on: NAMES_XR.m !== 'off', px: 22 });
}
// explore mode's footer: the default's turn, zoom and whole scene, then the Names button
function drawFootX(ctx, P) {
  setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText('Turn', 28, 58);
  vButton(ctx, P, 'turn:on', 100, 40, 90, 56, 'On', () => setTurn('on'), { on: X.turn === 'on', px: 22 });
  vButton(ctx, P, 'turn:off', 198, 40, 90, 56, 'Off', () => setTurn('off'), { on: X.turn === 'off', px: 22 });
  ctx.fillText('Zoom', 330, 58);
  vButton(ctx, P, 'z-', 404, 40, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', 466, 40, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
  vButton(ctx, P, 'home', 548, 40, 210, 56, 'Whole scene', () => (typeof xrWhole === 'function' ? xrWhole() : flyTo(view(X.scene, 'default'))), { px: 22 });
  vButton(ctx, P, 'names', 774, 40, 210, 56, namesLabel(), namesNext, { on: NAMES_XR.m !== 'off', px: 22 });
}
