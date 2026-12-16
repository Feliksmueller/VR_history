// Made by src/data/elites_prep.ipynb (elites_prep.py) from the Byzantine elite network (People and locations.xml):
// never edited by hand (run the notebook again). The people and links counted (each relation's links), the years
// they are recorded, the layouts in data/elites.json's order, the dimensions the sweep chose for the UMAP layout,
// the largest connected part, the people with no link, the person with the most links, and the size of
// data/elites.json.
const ELITES_META = {"people":2243,"links":5304,"rels":[{"key":"kinship","name":"Kinship","links":1609},{"key":"marriage","name":"Marriage","links":187},{"key":"allegiance","name":"Allegiance","links":1300},{"key":"diplomacy","name":"Diplomacy","links":519},{"key":"friendship","name":"Friendship and Support","links":1112},{"key":"conflict","name":"Conflict","links":577}],"years":[1204,1439],"layouts":["web","relation","roles","springnd"],"dims":{"springnd":5},"largest":2214,"alone":9,"hub":{"name":"Palaiologos Andronikos II.","links":482},"bytes":452137};
if (typeof module !== 'undefined') module.exports = ELITES_META;
