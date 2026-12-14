// The Earth (tools/engine/e2_scene.js's globeSet; its options GLOBE in engine/e2_scene.js, its surface the story's own relief
// picture) with the Roman roads and their network on it (sets/roads.js: romanRoads). Both as functions: a set's file is
// pasted before engine/e2_scene.js states GLOBE. Its anchors are centre, each of GLOBE.places and the network's named
// places p1 ... p8; its views default (GLOBE.explore) and each of GLOBE.views; explore mode's View control picks among them.
// Its params are the roads' (sets/roads.js): a param's default here is its value all through the story unless timeline.json
// keys it; the opening's legionary (sets/legion.js: romanLegion) is drawn on it too, earth_leg and earth_melt. set.roman is the roads' own (their network, its paths, picking): explore mode asks it (e4_explore.js).
SETS.earth = K => {
  const set = globeSet(K, GLOBE, 'earth'), roads = romanRoads(K, set), legion = romanLegion(K, set, roads);
  Object.assign(set.cam, legion.views);
  return Object.assign(set, {
    params: Object.assign({}, roads.params, legion.params), roman: roads,
    update(S, t) { roads.update(S, t); legion.update(S, t); if (typeof exploreLabelsOff === 'function') exploreLabelsOff(); },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['med', 'Mediterranean'], ['north', 'Europe']] }],
  });
};
SETS.earth.prep = () => globePrep(GLOBE);   // its land drawn a step at a time in the load's steps
