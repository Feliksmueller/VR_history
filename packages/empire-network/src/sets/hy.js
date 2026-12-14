// One word of the four as a network set (engine/e2_scene.js, wordSet): its own word, then its nodes on the next word's
// letters, blended by hy_mix (timeline.json ramps it). Its data: EMPIRE_NETWORK_DATA.words (sets/data.js, generated).
SETS.hy = K => wordSet(K, 'hy');
SETS.hy.prep = () => netPrep(NETS.hy);   // (the network packed and loaded a step at a time in the load's steps)
