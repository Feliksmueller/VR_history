// The Earth (tools/engine/e2_scene.js's globeSet; its options GLOBE in engine/e2_scene.js, its surface the relief picture
// taken over from Roman Roads) with the atlas's routes (sets/routes.js: atlasRoutes), nodes (sets/nodes.js: atlasNodes) and
// paths (sets/paths.js: atlasPaths: the shortest route between two places, a connecting route lit) and overlays
// (sets/overlays.js: atlasOverlays: the journeys, the empires, the reference places) on it, and the mark of
// what explore mode has selected (atlasMark). Both as functions: a set's file is pasted before engine/e2_scene.js states
// GLOBE. Its anchors are centre and each of GLOBE.places; its views default (GLOBE.explore) and each of GLOBE.views;
// explore mode's View control picks among them. Its params are the routes', the nodes' and the overlays' (a param's
// default here is its value all through the story unless timeline.json keys it). set.atlas is the routes' own (their
// edges' columns, for explore mode and the time filter to come), set.nodes the nodes', set.paths the paths' and set.over the overlays' (their
// picks and tips, for explore mode), set.mark the selection's ring.
SETS.earth = K => {
  const set = globeSet(K, GLOBE, 'earth'), routes = atlasRoutes(K, set), nodes = atlasNodes(K, set, routes), paths = atlasPaths(K, set, routes, nodes), over = atlasOverlays(K, set);
  return Object.assign(set, {
    params: Object.assign({}, routes.params, nodes.params, paths.params, over.params), atlas: routes, nodes, paths, over, mark: atlasMark(K, set),
    update(S, t) { routes.update(S, t); nodes.update(S, t); paths.update(S, t); over.update(S, t); },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Afro-Eurasia'], ['med', 'Mediterranean'], ['east', 'Near East'], ['central', 'Central Asia'], ['china', 'China'], ['india', 'India'], ['africa', 'Africa']] }],
  });
};
// its land drawn a step at a time in the load's steps, and the routes', nodes' and overlays' files fetched meanwhile (both asked
// every step)
SETS.earth.prep = () => { const a = globePrep(GLOBE), b = atlasLoad(); return a && b; };
