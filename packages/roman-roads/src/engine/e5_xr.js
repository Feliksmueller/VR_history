//#extend -xrLabelH
// The default headset parts (tools/engine/defaults/e5_xr.js, its later changes reaching this story) with the label's
// height the story's own: the shared 2.1 cm at arm's length (xrLabelH) times the Names button's size (NAMES_XR,
// engine/e4_explore.js: large 1, small 0.55; off is hidden by labelFade, so never drawn at 0)
function xrLabelH() { return 0.021 * Math.max(0.1, namesK()) / XR.R; }
