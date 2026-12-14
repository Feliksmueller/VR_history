// One word of the four as a network set (engine/e2_scene.js, wordSet): its own word, then its nodes on the next word's
// letters, blended by ar_mix (timeline.json ramps it). Its data: EMPIRE_NETWORK_DATA.words (sets/data.js, generated).
SETS.ar = K => wordSet(K, 'ar');
SETS.ar.prep = () => netPrep(NETS.ar);   // (the network packed and loaded a step at a time in the load's steps)
