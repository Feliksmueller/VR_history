//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('histogenes', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'histogenes';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The land's sizes, places and life, made by src/data/gen_land.mjs (never edited by hand): see that file
const HISTOGENES_LAND = {"about":"made by src/data/gen_land.mjs from src/source/ and the elevation tiles: never edit by hand","window":{"west":16.05,"east":16.76,"south":47.875,"north":48.6},"zoom":12,"W":2069,"H":3172,"LT":0.02545522787854499,"X0":571037,"Y0":361872,"hmin":115.4,"hmax":897.2,"exag":2.5,"grid":{"step":9,"nx":230,"ny":353},"counts":{"danube":144,"danubeVerts":1380,"roads":10,"roadVerts":205,"roadsExtended":3,"sites":30,"sitesAll":30,"graves":609,"trees":13800,"buildings":1039,"movers":28,"boats":11,"herds":36,"animals":294,"flocks":7,"smoke":40},"colours":{"roman":"#e0a528","lombard":"#3f86c4","avar":"#c23a4a"},"roads":[{"id":"23544","name":"Vindobona-Carnuntum","type":"Main Road","certainty":"Conjectured","ext":false,"len":3.7238},{"id":"28202","name":"Comagena-Vindobona","type":"Secondary Road","certainty":"Conjectured","ext":false,"len":24.1479},{"id":"28203","name":"Cetio-Comagenis","type":"Main Road","certainty":"Conjectured","ext":false,"len":4.0848},{"id":"28206","name":"Vindobona-Muteno","type":"Main Road","certainty":"Conjectured","ext":false,"len":2.7375},{"id":"28288","name":"Vindobona-Cannabiaca","type":"Main Road","certainty":"Conjectured","ext":false,"len":17.5042},{"id":"28812","name":"Comagena-Vindobona","type":"Main Road","certainty":"Conjectured","ext":false,"len":16.6266},{"id":"28894","name":"Augustina-Comagena","type":"Secondary Road","certainty":"Conjectured","ext":false,"len":2.6924},{"id":"old_east","name":"Vindobona-Carnuntum (continuation via Ala Nova)","type":"Main Road","certainty":"Traced from map image","ext":true,"len":12.6187},{"id":"old_south","name":"Vindobona-Aquae (continuation south)","type":"Main Road","certainty":"Traced from map image","ext":true,"len":29.8348},{"id":"old_southeast","name":"Branch east of Aquae, south-east","type":"Main Road","certainty":"Traced from map image","ext":true,"len":11.5186}],"roadPaths":[[[-0.2341,5.7693],[-0.4047,5.5458],[-0.3122,5.382],[-0.564,4.986],[-0.7505,4.5423],[-0.8567,4.3307],[-1.1471,3.9478],[-1.3092,3.7613],[-1.4101,3.7001],[-2.2044,3.3555],[-2.346,3.2538],[-2.2988,3.2007],[-2.3862,3.1336]],[[-2.3862,3.1336],[-2.8186,3.0839],[-2.9615,3.0236],[-3.1787,2.8245],[-3.4469,2.7397],[-4.3926,2.5809],[-4.9148,2.475],[-5.1335,2.4538],[-5.7122,2.2314],[-6.5026,1.8395],[-7.3071,1.3417],[-7.9139,1.0662],[-8.288,0.8437],[-8.5279,0.4624],[-8.8313,0.2504],[-9.2618,-0.1522],[-9.163,-0.3111],[-9.1842,-0.6184],[-9.1418,-0.9999],[-8.7537,-1.2542],[-8.6196,-1.445],[-8.6196,-1.6781],[-8.4785,-1.71],[-8.4009,-1.8266],[-8.7608,-2.1657],[-8.9936,-2.5261],[-9.5159,-2.8336],[-9.6993,-3.0138],[-9.9111,-3.1621],[-10.8214,-3.1197],[-11.2519,-3.0561],[-11.8517,-2.8441],[-12.0423,-2.8653],[-12.3033,-3.0244],[-12.6068,-3.2893],[-12.9031,-3.6286],[-13.1502,-3.7558],[-13.4395,-3.8089],[-13.7077,-3.8831],[-14.0746,-3.8831],[-14.5757,-3.83],[-14.5974,-4.0375],[-14.5404,-4.2966],[-14.4063,-4.4026],[-14.0746,-4.5512],[-14.0746,-4.901],[-14.131,-5.1026],[-14.131,-5.2828],[-14.3428,-5.5692],[-14.3498,-5.8662],[-14.1593,-6.5132],[-13.9406,-6.8632],[-13.8064,-6.842],[-13.3407,-6.4708],[-12.9808,-6.6511],[-12.5292,-7.0648],[-12.1904,-7.3088],[-11.6894,-7.4573],[-11.139,-7.5634],[-10.9197,-7.8752]],[[-2.3862,3.1336],[-2.6084,3.897],[-2.7093,4.3882],[-2.8152,4.7322],[-2.8593,5.2615],[-2.9916,5.6717],[-3.0595,5.7693]],[[-10.9197,-7.8752],[-10.4772,-7.7782],[-10.0152,-7.8165],[-9.5633,-7.9593],[-8.9992,-7.7682],[-8.567,-7.4748],[-8.2992,-7.4446],[-7.7683,-7.5504],[-7.3304,-7.5812],[-6.732,-7.5209],[-6.3278,-7.5863],[-6.0707,-7.5921],[-5.9399,-7.3975],[-5.6565,-6.6167],[-5.3388,-6.4176],[-4.9467,-5.8344],[-3.75,-4.2353],[-3.0103,-3.0795],[-2.8731,-2.7887],[-2.8245,-2.5512],[-2.8716,-2.3072],[-3.1424,-1.7247],[-3.2265,-1.2513],[-3.3431,-0.8737],[-3.3727,-0.6854],[-3.3508,-0.1872],[-3.5316,0.3496],[-3.5922,1.0421],[-3.6502,1.374],[-3.6526,1.6009],[-3.6233,1.8012],[-3.5432,2.0976],[-3.4445,2.318],[-3.3626,2.3581],[-3.3674,2.3782],[-3.23,2.4185],[-2.9192,2.6013],[-2.3862,3.1336]],[[-10.9197,-7.8752],[-11.1531,-8.1045],[-11.6188,-8.2743],[-12.141,-8.4123],[-12.2327,-8.582],[-12.5292,-8.8261],[-13.0161,-8.7518],[-13.63,-8.8368],[-14.2793,-8.8791],[-14.8156,-9.2082],[-15.7189,-8.8368],[-16.0082,-8.5608],[-16.7069,-8.2531],[-17.3326,-8.1101],[-17.7653,-7.8287],[-18.2311,-7.4998],[-18.6898,-7.2133],[-19.1555,-7.0329],[-19.6072,-6.9375],[-20.08,-7.4149],[-21.1174,-7.8605],[-21.7525,-8.0939],[-22.5641,-8.4441],[-23.0933,-8.7094],[-23.7938,-8.9609],[-24.6155,-9.401],[-25.3015,-9.9388],[-25.5397,-10.0979],[-25.672,-10.1312]],[[-0.2341,5.7693],[0.3957,6.7879],[1.4145,8.3177],[2.4324,9.0824],[3.578,9.6437],[4.7999,10.5605],[6.5052,10.9171],[8.5419,11.2993],[10.1708,11.7582],[10.3178,11.7996],[10.4648,11.841],[10.6119,11.8824],[10.7589,11.9238],[10.9059,11.9652],[11.0529,12.0066],[11.1999,12.048],[11.3469,12.0894],[11.4939,12.1309],[11.6409,12.1723],[11.7879,12.2137],[11.935,12.2551],[12.082,12.2965],[12.229,12.3379],[12.376,12.3793],[12.523,12.4207],[12.67,12.4621],[12.817,12.5035],[12.964,12.5449],[13.111,12.5864],[13.2581,12.6278],[13.4051,12.6692],[13.5521,12.7106],[13.6991,12.752],[13.8461,12.7934],[13.9931,12.8348],[14.1401,12.8762],[14.2871,12.9176],[14.4341,12.959],[14.5811,13.0004],[14.7282,13.0419],[14.8752,13.0833],[15.0222,13.1247],[15.1692,13.1661],[15.3162,13.2075],[15.4632,13.2489],[15.6102,13.2903],[15.7572,13.3317],[15.9042,13.3731],[16.0513,13.4145],[16.1983,13.456],[16.3453,13.4974],[16.4923,13.5388],[16.6393,13.5802],[16.7863,13.6216],[16.9333,13.663],[17.0803,13.7044],[17.2273,13.7458],[17.3744,13.7872],[17.5214,13.8286],[17.6684,13.87],[17.8154,13.9115],[17.9624,13.9529],[18.1094,13.9943],[18.2564,14.0357],[18.4034,14.0771],[18.5504,14.1185],[18.6974,14.1599],[18.8445,14.2013],[18.9915,14.2427],[19.1385,14.2841],[19.2855,14.3255],[19.4325,14.367],[19.5795,14.4084],[19.7265,14.4498],[19.8735,14.4912],[20.0205,14.5326],[20.1676,14.574],[20.3146,14.6154],[20.4616,14.6568],[20.6086,14.6982],[20.7556,14.7396],[20.9026,14.7811],[21.0496,14.8225],[21.1966,14.8639],[21.3436,14.9053],[21.4906,14.9467],[21.6377,14.9881],[21.7847,15.0295],[21.9317,15.0709],[22.0787,15.1123],[22.2257,15.1537],[22.3727,15.1951],[22.5197,15.2366],[22.6667,15.278],[22.8137,15.3194],[22.9608,15.3608],[23.1078,15.4022],[23.2548,15.4436],[23.4018,15.485],[23.5488,15.5264],[23.6958,15.5678],[23.8428,15.6092],[23.9898,15.6506],[24.1368,15.6921],[24.2839,15.7335],[24.4309,15.7749],[24.5779,15.8163],[24.7249,15.8577],[24.8719,15.8991],[25.0189,15.9405],[25.1659,15.9819],[25.3129,16.0233],[25.4599,16.0647],[25.6069,16.1062],[25.754,16.1476],[25.901,16.189]],[[-3.0595,5.7693],[-3.677,6.5333],[-4.1856,7.1704],[-4.695,8.5722],[-5.4587,9.9748],[-5.968,11.1205],[-6.4767,11.8848],[-6.7821,13.4132],[-6.8333,15.9593],[-7.0372,17.7407],[-6.9349,19.0135],[-7.2403,19.9044],[-7.5458,20.845],[-8.3859,21.3031],[-8.7677,22.32],[-9.9132,24.0485],[-10.5494,24.7346],[-11.0076,26.8945],[-11.4406,27.6567],[-12.0767,29.6893],[-12.7136,31.72],[-12.8404,32.9896],[-12.8556,33.1416],[-12.8708,33.2936],[-12.8859,33.4456],[-12.9011,33.5975],[-12.9163,33.7495],[-12.9315,33.9015],[-12.9467,34.0535],[-12.9618,34.2054],[-12.977,34.3574],[-12.9922,34.5094],[-13.0074,34.6614],[-13.0225,34.8133],[-13.0377,34.9653],[-13.0529,35.1173],[-13.0681,35.2693],[-13.0832,35.4212],[-13.0984,35.5732],[-13.1136,35.7252],[-13.1288,35.8772],[-13.1439,36.0291],[-13.1591,36.1811],[-13.1743,36.3331],[-13.1895,36.4851],[-13.2046,36.637],[-13.2198,36.789],[-13.235,36.941],[-13.2502,37.093],[-13.2653,37.2449],[-13.2805,37.3969],[-13.2957,37.5489],[-13.3109,37.7009],[-13.3261,37.8528],[-13.3412,38.0048],[-13.3564,38.1568],[-13.3716,38.3088],[-13.3868,38.4607],[-13.4019,38.6127],[-13.4171,38.7647],[-13.4323,38.9167],[-13.4475,39.0686],[-13.4626,39.2206],[-13.4778,39.3726],[-13.493,39.5246],[-13.5082,39.6765],[-13.5233,39.8285],[-13.5385,39.9805]],[[-9.9132,24.0485],[-8.7677,24.176],[-8.004,24.6083],[-7.7497,25.2434],[-8.0552,26.6408],[-7.5458,27.0984],[-7.4954,27.9115],[-7.8772,29.3083],[-7.6222,29.6893],[-7.7497,30.1965],[-7.2403,30.9583],[-6.4767,31.9735],[-5.5862,32.8623],[-5.4781,32.9702],[-5.37,33.0781],[-5.2619,33.186],[-5.1538,33.2939],[-5.0457,33.4018],[-4.9376,33.5097],[-4.8295,33.6176],[-4.7214,33.7255],[-4.6133,33.8334],[-4.5052,33.9413],[-4.3972,34.0492],[-4.2891,34.1571],[-4.181,34.265],[-4.0729,34.3729],[-3.9648,34.4808],[-3.8567,34.5887],[-3.7486,34.6966],[-3.6405,34.8045],[-3.5324,34.9124],[-3.4243,35.0203],[-3.3162,35.1282],[-3.2081,35.2361],[-3.1,35.344],[-2.9919,35.4519],[-2.8838,35.5598],[-2.7757,35.6677],[-2.6676,35.7756],[-2.5595,35.8835],[-2.4514,35.9914],[-2.3433,36.0993],[-2.2353,36.2072],[-2.1272,36.3151],[-2.0191,36.423],[-1.911,36.5309],[-1.8029,36.6388],[-1.6948,36.7467],[-1.5867,36.8546],[-1.4786,36.9625],[-1.3705,37.0704],[-1.2624,37.1783],[-1.1543,37.2862],[-1.0462,37.3941],[-0.9381,37.502],[-0.83,37.6099],[-0.7219,37.7178],[-0.6138,37.8257],[-0.5057,37.9336],[-0.3976,38.0415],[-0.2895,38.1494],[-0.1814,38.2573],[-0.0734,38.3652],[0.0347,38.4731],[0.1428,38.581],[0.2509,38.6889],[0.359,38.7968],[0.4671,38.9047],[0.5752,39.0126],[0.6833,39.1205],[0.7914,39.2284],[0.8995,39.3363],[1.0076,39.4442],[1.1157,39.5521],[1.2238,39.66],[1.3319,39.7679],[1.44,39.8758],[1.5481,39.9837]]],"movers":[[0,2.354,-0.10358049959735945,0],[1,12.365,-0.12496332053327933,0],[1,17.113,-0.06388338984828443,2],[1,20.271,0.10908391565992497,0],[1,10.924,-0.3348996414616704,1],[1,20.428,-0.0643338432146702,2],[2,0.43,0.11710438661114313,0],[3,16.559,0.11874805516679772,0],[3,11.303,0.07654347684257665,2],[3,5.441,-0.321657410107553,1],[3,14.174,0.07305127298040316,2],[4,3.387,0.10651261034817434,0],[4,11.306,-0.07832128387386911,2],[4,9.678,-0.32289384710788727,1],[5,8.474,-0.2770538404211402,1],[5,18.76,-0.09631214169110171,0],[5,20.118,0.28959285622835157,1],[5,15.97,0.10363636212307029,0],[5,21.206,0.12119385363091716,0],[6,6.134,-0.3356131807416678,1],[6,15.295,-0.29504191359877585,1],[6,36.668,0.09425146839139052,0],[6,4.11,-0.3646603276878595,1],[6,36.044,0.34812967254221444,1],[7,1.344,-0.0759676395498682,2],[7,15.164,0.33974593176692724,1],[7,4.829,0.3430655740350485,1],[7,15.523,0.09643429082655347,0]],"rivPaths":[[[1.7121,-1.3394],[1.8273,-1.4206],[1.8809,-1.5558],[1.8693,-1.6957],[1.8053,-1.8357],[1.8179,-1.9376],[1.9157,-2.0445],[2.0557,-2.1072],[2.2338,-2.1147],[2.3023,-2.0918],[2.3325,-2.0265],[2.3508,-1.7723],[2.4376,-1.6819],[2.5649,-1.6039],[2.7685,-1.6196],[2.9721,-1.7553],[3.1757,-1.7586],[3.2521,-1.737],[3.3818,-1.594],[3.4573,-1.2503],[3.7045,-0.9703],[3.7841,-0.8302],[3.8201,-0.4866],[3.9412,-0.2957],[3.9591,-0.232],[3.9428,-0.0921],[3.847,0.0988],[3.8403,0.2134],[3.8717,0.2897],[3.9649,0.3889],[4.0285,0.4313],[4.1558,0.4734],[4.4358,0.479],[4.8558,0.3202],[5.1358,0.2907],[5.5431,0.4179],[5.6449,0.4943],[5.8615,0.7225],[5.8833,0.7862],[5.8837,0.95],[5.9569,1.0539],[6.0558,1.2689],[6.1342,1.3596],[6.2559,1.4581],[6.4977,1.5408],[6.7904,1.7098],[6.9478,1.8553],[7.0163,2.0971],[7.0251,2.4908],[7.2777,2.9005],[7.3759,2.9241],[7.5286,2.9061],[7.8595,2.6307],[8.0377,2.5615],[8.266,2.6213],[8.4579,2.8185],[8.5977,2.8862]],[[-18.6521,-11.7378],[-18.5203,-11.8164],[-18.3907,-12.0178],[-18.2207,-12.5269],[-18.1188,-12.7306],[-18.0089,-12.8961],[-17.8375,-13.0685],[-17.5868,-13.2027],[-17.5041,-13.282],[-17.4429,-13.3002],[-17.1502,-13.2982],[-17.0396,-13.2375],[-16.9899,-13.1506],[-16.9469,-12.9342],[-16.9082,-12.8451],[-16.8066,-12.7051],[-16.6422,-12.414],[-16.577,-12.3532],[-16.5011,-12.3263],[-16.4397,-12.3385],[-16.4032,-12.3757],[-16.3083,-12.7179],[-16.2177,-12.896],[-16.0938,-13.0193],[-15.9793,-13.0597],[-15.8393,-13.0484],[-15.7003,-12.9982],[-15.5557,-12.8069],[-15.432,-12.6852],[-15.2029,-12.5044],[-15.0884,-12.4691],[-14.9993,-12.4853],[-14.915,-12.5441],[-14.7056,-12.8578],[-14.6172,-12.9547],[-14.4902,-13.0332],[-14.3883,-13.0599],[-14.0192,-13.0402],[-13.5992,-12.8575],[-13.5102,-12.8354],[-13.3829,-12.8465],[-13.1283,-12.9084],[-12.6955,-12.8706],[-11.5246,-12.8956],[-10.5191,-12.7688]],[[11.6651,10.8665],[11.6546,10.9431],[11.6777,11.0191],[11.8687,11.2146],[12.0851,11.3468],[12.4669,11.5171],[13.3451,11.7088],[14.0325,11.8092],[14.3379,11.9432],[14.8088,12.0552],[14.987,12.1551],[15.3434,12.4252],[15.547,12.5014],[15.8906,12.5461],[16.3107,12.5457],[16.5398,12.5212],[16.7179,12.5347],[16.998,12.6647],[17.3543,12.9015],[17.6725,13.0347],[17.8761,13.0785],[18.2198,13.0918],[18.4107,13.184],[18.678,13.3706],[18.9962,13.5004],[19.3016,13.5265]],[[-24.2395,-10.8342],[-23.9086,-10.7543],[-23.6031,-10.5599],[-23.1831,-10.3608],[-22.9413,-10.2048],[-22.8013,-10.175],[-22.6867,-10.1783],[-22.394,-10.2852],[-22.1779,-10.4368],[-21.9229,-10.7451],[-21.7449,-10.9085],[-21.6686,-10.9511],[-21.5794,-10.9565],[-21.2358,-10.8772],[-20.9176,-10.9055],[-20.6376,-10.7872],[-20.4849,-10.765],[-20.1412,-10.8428],[-19.5303,-11.0774],[-18.945,-11.1672],[-18.8552,-11.2426],[-18.7618,-11.5087],[-18.6521,-11.7378]],[[1.5211,3.4081],[1.6612,3.4106],[1.8519,3.458],[1.9539,3.5356],[2.0716,3.688],[2.2005,3.9167],[2.3432,4.0707],[2.3775,4.1462],[2.4018,4.2989],[2.5757,4.5153],[2.6554,4.9098],[2.7812,5.0387],[2.8958,5.0713],[3.1249,5.0595],[3.2012,5.0366],[3.7851,4.7026],[4.0289,4.4539],[4.2321,4.4178],[4.3849,4.3527],[4.474,4.3701],[4.6903,4.4901],[4.9576,4.7414],[5.0722,4.8169],[5.174,4.8333],[5.4667,4.8223],[5.5489,4.7567],[5.5857,4.668],[5.6186,4.439],[5.6095,4.1335],[5.6576,3.9298]],[[19.3016,13.5265],[19.379,13.5844],[20.0907,13.8308],[20.8926,13.8447],[21.0963,13.8296],[21.2744,13.7932],[22.089,13.5252],[22.4072,13.3999],[23.12,13.1954],[23.2467,13.1394],[23.3236,13.0682]],[[12.556,10.5482],[12.7978,10.5948],[13.0524,10.6157],[13.167,10.5835],[13.3706,10.486],[14.2106,10.5042],[14.3379,10.5643],[14.6561,10.7972],[14.848,11.0188],[15.0507,11.1281],[15.2288,11.1952],[15.6107,11.2826],[15.878,11.311],[16.0434,11.2991]],[[1.8521,7.0736],[1.7774,7.4045],[1.8051,7.6464],[2.0069,8.0148],[2.1227,8.12],[2.1896,8.2226],[2.2595,8.2667],[2.6157,8.4287],[3.1249,8.5019],[3.6976,8.3787],[3.9374,8.2764],[4.0158,8.1808]],[[-8.4318,-13.036],[-8.1391,-13.1173],[-7.91,-13.1497],[-7.2736,-13.1486],[-7.134,-13.0916],[-7.0691,-13.0232],[-6.9671,-12.8451],[-6.76,-12.5906],[-6.4633,-12.1451],[-6.3984,-11.916],[-6.4318,-11.6741],[-6.4082,-11.496]],[[10.8378,8.6264],[11.0414,8.7134],[11.1942,8.7383],[11.4105,8.7401],[11.6269,8.7159],[11.7797,8.7259],[11.9298,8.7909],[12.1838,9.0084],[12.2594,9.1228],[12.3095,9.2627],[12.3687,9.8227],[12.4328,10.0519],[12.4909,10.3828],[12.556,10.5482]],[[-6.4082,-11.496],[-6.4268,-11.2033],[-6.5095,-10.8851],[-6.5226,-10.7451],[-6.52,-10.5415],[-6.4694,-10.1214],[-6.4123,-9.9051],[-6.3724,-9.8186],[-6.2705,-9.7248],[-6.2447,-9.5487],[-6.1873,-9.4613],[-6.0899,-9.3862],[-5.7747,-9.234],[-5.6323,-8.9786],[-5.5172,-8.8995]]],"boats":[[0,10.535,-0.06,1],[1,0.665,0.14614175523165612,1],[2,4.618,0.1452887559775263,0],[3,0.953,0.1442238193517551,0],[4,3.07,-0.06,0],[5,1.907,0.13105550462380053,1],[6,1.55,0.15977654590737075,0],[7,2.654,-0.06,0],[8,2.482,-0.06,0],[9,0.776,0.15767400784417987,0],[10,0.564,0.13733943781349808,1]],"herds":[{"x":-5.6264,"z":-8.1319,"kind":1,"n":6,"r":0.06,"ph":76.77},{"x":-16.4307,"z":-9.5726,"kind":1,"n":5,"r":0.06,"ph":98.81},{"x":5.3244,"z":11.0173,"kind":0,"n":10,"r":0.05,"ph":80.69},{"x":0.9392,"z":12.3886,"kind":1,"n":5,"r":0.06,"ph":89.34},{"x":-12.8308,"z":26.3942,"kind":0,"n":11,"r":0.05,"ph":69.09},{"x":-12.0606,"z":25.6218,"kind":0,"n":11,"r":0.05,"ph":26.7},{"x":-8.2047,"z":18.1228,"kind":0,"n":6,"r":0.05,"ph":90.38},{"x":5.1542,"z":12.0181,"kind":0,"n":6,"r":0.05,"ph":23.31},{"x":-7.6635,"z":14.9,"kind":0,"n":10,"r":0.05,"ph":34.36},{"x":-8.2821,"z":14.9892,"kind":1,"n":4,"r":0.06,"ph":33.03},{"x":-7.1504,"z":14.364,"kind":0,"n":6,"r":0.05,"ph":82.5},{"x":4.5864,"z":11.3613,"kind":0,"n":8,"r":0.05,"ph":0.95},{"x":5.5375,"z":10.3228,"kind":1,"n":5,"r":0.06,"ph":94.35},{"x":-9.1067,"z":17.8717,"kind":0,"n":6,"r":0.05,"ph":39.23},{"x":-13.7697,"z":35.809,"kind":0,"n":7,"r":0.05,"ph":52.43},{"x":4.4842,"z":9.2503,"kind":0,"n":10,"r":0.05,"ph":94.99},{"x":-9.7974,"z":11.8971,"kind":1,"n":6,"r":0.06,"ph":73},{"x":-9.5039,"z":6.4578,"kind":1,"n":5,"r":0.06,"ph":56.63},{"x":-4.3616,"z":5.2356,"kind":0,"n":9,"r":0.05,"ph":24.54},{"x":-7.879,"z":8.4254,"kind":0,"n":9,"r":0.05,"ph":88.97},{"x":-7.7781,"z":8.1466,"kind":0,"n":10,"r":0.05,"ph":28.62},{"x":-7.4271,"z":6.2526,"kind":0,"n":9,"r":0.05,"ph":80.2},{"x":-1.8541,"z":18.2016,"kind":1,"n":4,"r":0.06,"ph":0.71},{"x":3.7546,"z":14.7741,"kind":0,"n":8,"r":0.05,"ph":24.67},{"x":-4.5731,"z":13.9674,"kind":1,"n":3,"r":0.06,"ph":51.56},{"x":3.5486,"z":-0.2091,"kind":0,"n":11,"r":0.05,"ph":32.17},{"x":4.1966,"z":0.5616,"kind":0,"n":11,"r":0.05,"ph":56.48},{"x":13.8185,"z":5.9528,"kind":1,"n":5,"r":0.06,"ph":31.3},{"x":13.8818,"z":6.5519,"kind":0,"n":8,"r":0.05,"ph":74.69},{"x":21.8172,"z":-12.5482,"kind":1,"n":3,"r":0.06,"ph":73.11},{"x":21.2312,"z":-12.2461,"kind":0,"n":7,"r":0.05,"ph":67.26},{"x":12.8204,"z":-36.0689,"kind":1,"n":3,"r":0.06,"ph":26.11},{"x":13.7244,"z":-36.9112,"kind":0,"n":8,"r":0.05,"ph":38.55},{"x":15.1049,"z":-24.0347,"kind":1,"n":5,"r":0.06,"ph":69.89},{"x":15.6945,"z":-24.7941,"kind":0,"n":8,"r":0.05,"ph":70.04},{"x":22.8796,"z":-1.681,"kind":0,"n":10,"r":0.05,"ph":35.73}],"flocks":[{"x":14.0325,"z":11.8092,"r":2.76,"y":1.08,"w":0.069,"ph":1.15,"n":7},{"x":-21.2358,"z":-10.8772,"r":2.3,"y":1.03,"w":0.079,"ph":1.18,"n":8},{"x":5.5857,"z":4.668,"r":2.53,"y":1.06,"w":-0.075,"ph":1.92,"n":8},{"x":12.3095,"z":9.2627,"r":3.18,"y":0.98,"w":-0.063,"ph":0.35,"n":5},{"x":4.0289,"z":4.4539,"r":1.51,"y":1.26,"w":0.068,"ph":1.75,"n":6},{"x":11.7797,"z":8.7259,"r":3.21,"y":0.71,"w":0.058,"ph":1.56,"n":6},{"x":3.7851,"z":4.7026,"r":3.34,"y":1,"w":0.067,"ph":0.23,"n":8}],"smoke":[[-6.1286,-7.7893],[-5.6922,-7.3956],[-16.9782,-9.7758],[-16.6935,-9.9139],[4.8699,10.3137],[4.9251,10.4593],[1.2273,11.8838],[-12.74,25.4205],[-12.4859,25.5759],[-8.6346,17.6815],[5.3419,11.2305],[-7.0909,14.8719],[-7.3746,14.7664],[-7.823,14.7174],[5.2226,10.3876],[4.8922,10.1691],[-9.2174,17.388],[-13.4996,35.4377],[4.3289,9.8354],[-9.1701,11.7268],[-9.6426,6.1715],[-4.7977,4.8291],[-7.3806,7.8928],[-7.7091,8.809],[-7.3341,5.5906],[-1.5824,18.0921],[3.8672,14.2607],[-4.962,13.2827],[4.0931,-0.3048],[4.036,0.0099],[13.1931,6.4674],[12.976,6.2043],[21.5774,-12.9766],[21.3584,-13.0876],[12.8587,-36.8163],[12.7653,-36.6367],[14.9691,-24.8691],[14.5397,-24.6375],[22.6637,-1.1363],[-2.5229,3.0792]],"plans":[{"name":"Leobersdorf","n":153,"x":-13.2606,"z":35.4753,"lon":16.226313,"lat":47.919188,"r":44.9,"tri0":0,"tris":2734},{"name":"Mödling","n":456,"x":-9.1662,"z":17.5595,"lon":16.281535,"lat":48.080873,"r":66.6,"tri0":8202,"tris":7269}],"sites":[{"name":"Vindobona, former legionary fortress","what":"Late Roman settlement in the former legionary fortress","where":"Wien, 1st district","type":"fort","period":"roman","prec":"exact","place":"Wien 1","status":"confirmed","date":"Late antique civilian use with a reduced garrison; fortress structures given up c. 400, new dry-stone buildings; settlement traces into the 2nd half of the 5th c.","src":"Austria-Forum, Limes: Legionslager Wien","ruins":true,"uncertain":false,"x":-2.5865,"z":3.1183,"hx":-2.5865,"hz":3.1183,"houses":0},{"name":"Vindobona, civil town (Zivilstadt)","what":"Late Roman civil town","where":"Wien, 3rd district","type":"settlement","period":"roman","prec":"approx","place":"Wien 3, along the Rennweg","status":"NOT verified for 300+","date":"Municipium Vindobona along today's Rennweg; according to the Wien Geschichte Wiki gradually given up between 250 and 300. Use after 300 is not attested in the sources read; shown on request (Felix, 17 Dec 2026).","src":"Austria-Forum, Limes: Zivilstadt Wien; Wien Geschichte Wiki: Römische Kaiserzeit","ruins":true,"uncertain":true,"x":-1.2873,"z":4.9686,"hx":-1.2873,"hz":4.9686,"houses":0},{"name":"Klosterneuburg, fort","what":"Late Roman fort","where":"Klosterneuburg","type":"fort","period":"roman","prec":"approx","place":"Klosterneuburg, under Stiftsplatz / Kreuzgang / Albrechtsgasse","status":"confirmed","date":"Late antique U-tower and brick stamps; a 4th/5th-c. settlement recorded at Rathausplatz (2000)","src":"Austria-Forum, Limes: Kastell Klosterneuburg","ruins":false,"uncertain":false,"x":-5.8843,"z":-7.6249,"hx":-5.8843,"hz":-7.6249,"houses":8},{"name":"Zeiselmauer (Cannabiaca), fort and burgus","what":"Late Roman fort and burgus","where":"Zeiselmauer","type":"fort","period":"roman","prec":"exact","place":"Zeiselmauer","status":"confirmed","date":"Burgus under Valentinian I (364–375); fort left to civilian refugees; destroyed c. 453 (Ubl) or c. 460","src":"Austria-Forum / de.wikipedia: Kastell Zeiselmauer","ruins":false,"uncertain":false,"x":-16.9025,"z":-10.0475,"hx":-16.9025,"hz":-10.0475,"houses":8},{"name":"Schwechat (Ala Nova), fort","what":"Late Roman fort","where":"Schwechat","type":"fort","period":"roman","prec":"exact","place":"Schwechat, Alanovaplatz","status":"confirmed","date":"Late rebuilding phase of the 4th/5th c.: military camp converted into a civilian settlement in stone","src":"Austria-Forum: Kastell Ala Nova","ruins":false,"uncertain":false,"x":4.8005,"z":10.5586,"hx":4.8005,"hz":10.5586,"houses":8},{"name":"Unterlaa, villa rustica","what":"Late Roman villa rustica","where":"Wien, 10th district","type":"villa","period":"roman","prec":"exact","place":"Wien 10, Klederinger Straße, around the Johanneskirche","status":"confirmed","date":"Roman farm that lasted to the beginning of the Migration Period (Harl 1975)","src":"Wien Geschichte Wiki: Unterlaaer Kirche","ruins":false,"uncertain":false,"x":1.1372,"z":11.887,"hx":1.1372,"hz":11.887,"houses":5},{"name":"Baden (Aquae)","what":"Late Roman settlement","where":"Baden bei Wien","type":"settlement","period":"roman","prec":"locality","place":"Baden bei Wien","status":"NOT verified for 300+","date":"Roman settlement named in the Itinerarium Antonini; occupation after 300 not verified in the sources I read","src":"Austria-Forum, AEIOU: Aquae","ruins":false,"uncertain":true,"x":-12.6906,"z":25.8075,"hx":-12.6906,"hz":25.8075,"houses":14},{"name":"Mödling, Lombard-period cemetery","what":"Lombard period cemetery","where":"Mödling","type":"cemetery","period":"lombard","prec":"approx","place":"Mödling, between Guntramsdorfer Straße and Weißes-Kreuz-Gasse","status":"confirmed","date":"Mid-6th c.; perhaps the burial place of a single farmstead (Stadler 1979)","src":"Austria-Forum: Gräberfeld von Mödling","ruins":false,"uncertain":false,"x":-8.8722,"z":17.7674,"hx":-8.5232,"hz":17.7931,"houses":6},{"name":"Schwechat, Frauenfeld cemetery","what":"Lombard period cemetery","where":"Schwechat","type":"cemetery","period":"lombard","prec":"approx","place":"Schwechat, Flur Frauenfeld, south of the fort","status":"confirmed","date":"Migration period; grave 35 dated to the 6th c.","src":"E. Nowotny, Ein langobardisches Bronze-Becken?; Austria-Forum: Kastell Ala Nova","ruins":false,"uncertain":false,"x":4.9556,"z":11.216,"hx":5.2794,"hz":11.3488,"houses":6},{"name":"Brunn am Gebirge, Wolfholz: Lombard-period graves","what":"Lombard period cemetery","where":"Brunn am Gebirge","type":"cemetery","period":"lombard","prec":"locality","place":"Brunn am Gebirge, Flur Wolfholz","status":"existence confirmed; details not checked","date":"Lombard-period graves (Aspöck & Stadler 2003, Archaeologia Austriaca 87)","src":"Aspöck & Stadler 2003 (contents page); E. Nowotny, footnote","ruins":false,"uncertain":false,"x":-7.5377,"z":14.7924,"hx":-7.1913,"hz":14.7418,"houses":6},{"name":"Brunn am Gebirge, Wolfholz: Avar-period settlement","what":"Avar period settlement","where":"Brunn am Gebirge","type":"settlement","period":"avar","prec":"locality","place":"Brunn am Gebirge, Flur Wolfholz","status":"confirmed","date":"Avar period (not dated more closely in what I read); no cemetery found","src":"Herold & Stadler 2003, Antaeus 26, 179–186; Herold 2011","ruins":false,"uncertain":false,"x":-7.5747,"z":14.8812,"hx":-7.5747,"hz":14.8812,"houses":14},{"name":"Schwechat (Ala Nova): Avar-period settlement in the fort","what":"Avar period settlement","where":"Schwechat","type":"settlement","period":"avar","prec":"exact","place":"Schwechat, inside the Roman fort","status":"confirmed","date":"Avar-period occupation inside the Roman fort (2010 excavation); not dated more closely","src":"Austria-Forum: Kastell Ala Nova","ruins":false,"uncertain":false,"x":4.8518,"z":10.516,"hx":4.8518,"hz":10.516,"houses":14},{"name":"Mödling, An der Goldenen Stiege","what":"Avar period cemetery","where":"Mödling","type":"cemetery","period":"avar","prec":"exact","place":"Mödling, An der Goldenen Stiege","status":"confirmed","date":"Avar period; the press release for Wang et al. 2025 says 8th c.","src":"Your file moe_graves_polygons.geojson; Austria-Forum: Gräberfeld von Mödling; Wang et al. 2025, Nature","ruins":false,"uncertain":false,"x":-9.1659,"z":17.5598,"hx":-9.276,"hz":17.2276,"houses":6},{"name":"Leobersdorf","what":"Avar period cemetery","where":"Leobersdorf","type":"cemetery","period":"avar","prec":"exact","place":"Leobersdorf","status":"confirmed","date":"Avar period; the press release for Wang et al. 2025 says 8th c. (monograph: Daim 1987)","src":"Your file Leo_geoGraves.geojson; Wang et al. 2025, Nature","ruins":false,"uncertain":false,"x":-13.2608,"z":35.4739,"hx":-13.6076,"hz":35.4269,"houses":6},{"name":"Wien 11, Csokorgasse","what":"Avar period cemetery","where":"Wien, 11th district","type":"cemetery","period":"avar","prec":"exact","place":"Wien 11 (Simmering), Csokorgasse","status":"confirmed","date":"Beginning of the 7th to late 8th c.","src":"Wien Geschichte Wiki: Awarengräber","ruins":false,"uncertain":false,"x":4.6471,"z":9.7248,"hx":4.357,"hz":9.9206,"houses":6},{"name":"Wien 23, Liesing","what":"Avar period cemetery","where":"Wien, 23rd district","type":"cemetery","period":"avar","prec":"locality","place":"Wien 23 (Liesing)","status":"confirmed","date":"7th/8th c. (monograph: Moßler 1975, MAG 105)","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-8.9835,"z":11.5493,"hx":-9.3256,"hz":11.623,"houses":6},{"name":"Wien 13, Unter-St.-Veit","what":"Avar period cemetery","where":"Wien, 13th district","type":"cemetery","period":"avar","prec":"locality","place":"Wien 13, Unter-St.-Veit","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-9.5766,"z":5.6581,"hx":-9.5545,"hz":6.0074,"houses":6},{"name":"Wien 6, Stumpergasse 2","what":"Avar period cemetery","where":"Wien, 6th district","type":"cemetery","period":"avar","prec":"approx","place":"Wien 6, Stumpergasse 2","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-4.4755,"z":5.0297,"hx":-4.8061,"hz":4.9147,"houses":6},{"name":"Wien 12, Hervicusgasse","what":"Avar period cemetery","where":"Wien, 12th district","type":"cemetery","period":"avar","prec":"approx","place":"Wien 12, Hervicusgasse","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-7.531,"z":8.3077,"hx":-7.5752,"hz":7.9605,"houses":6},{"name":"Wien 12, Südwestfriedhof","what":"Avar period cemetery","where":"Wien, 12th district","type":"cemetery","period":"avar","prec":"approx","place":"Wien 12, Südwestfriedhof","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-7.8365,"z":8.46,"hx":-7.8536,"hz":8.8096,"houses":6},{"name":"Wien 14, Penzinger Straße","what":"Avar period cemetery","where":"Wien, 14th district","type":"cemetery","period":"avar","prec":"locality","place":"Wien 14, Penzinger Straße","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-7.4168,"z":5.449,"hx":-7.2218,"hz":5.7397,"houses":6},{"name":"Achau","what":"Avar period cemetery","where":"Achau","type":"cemetery","period":"avar","prec":"approx","place":"South of Achau, on the Pottendorfer Linie railway","status":"confirmed","date":"Late 7th to 9th c. (late Avar I–III); excavated 2020","src":"ÖAW IMAFO: Next stop Achau","ruins":false,"uncertain":false,"x":-1.4208,"z":18.5441,"hx":-1.3899,"hz":18.1955,"houses":6},{"name":"Zwölfaxing","what":"Avar period cemetery","where":"Zwölfaxing","type":"cemetery","period":"avar","prec":"locality","place":"Zwölfaxing (one part at the Burstyn-Kaserne)","status":"existence confirmed; details not checked","date":"Avar period (two monographs: Lippert; Müller 2015, Burstyn-Kaserne)","src":"Das awarenzeitliche Gräberfeld von Zwölfaxing (catalogue record)","ruins":false,"uncertain":false,"x":4.2883,"z":14.3261,"hx":3.9406,"hz":14.2857,"houses":6},{"name":"Vösendorf","what":"Avar period cemetery","where":"Vösendorf","type":"cemetery","period":"avar","prec":"locality","place":"Vösendorf (site \"S1\")","status":"existence confirmed; details not checked","date":"Avar period (\"Die awarische Bevölkerung von Vösendorf/S1\", 2017)","src":"Pany-Kucera & Wiltschke-Schrotta 2023, Ann. NHM Wien A 124 (cites the 2017 study)","ruins":false,"uncertain":false,"x":-5.128,"z":13.1045,"hx":-5.0139,"hz":13.4353,"houses":6},{"name":"Wien 22, Hirschstetten","what":"Avar period settlement","where":"Wien, 22nd district","type":"settlement","period":"avar","prec":"exact","place":"Wien 22 (Donaustadt), Hirschstetten","status":"from Felix’s list; no published source found by me","date":"Avar-period settlement (from your list)","src":"Felix’s site list","ruins":false,"uncertain":false,"x":4.3038,"z":-0.049,"hx":4.3038,"hz":-0.049,"houses":14},{"name":"Oberhausen, Im Kreutzfeld","what":"Avar period settlement","where":"Oberhausen (Groß-Enzersdorf)","type":"settlement","period":"avar","prec":"exact","place":"Oberhausen (Groß-Enzersdorf), Flur Im Kreutzfeld","status":"from Felix’s list; no published source found by me","date":"Avar-period settlement (from your list)","src":"Felix’s site list","ruins":false,"uncertain":false,"x":13.147,"z":6.3854,"hx":13.147,"hz":6.3854,"houses":14},{"name":"Schönkirchen, Breitenbau","what":"Avar period settlement","where":"Schönkirchen-Reyersdorf","type":"settlement","period":"avar","prec":"exact","place":"Schönkirchen-Reyersdorf, Flur Breitenbau","status":"confirmed","date":"Early medieval settlement remains beside 69 Avar graves (gas-pipeline excavation 1993/94); a further 12 late Avar graves found in Schönkirchen-Reyersdorf in 1979","src":"C. Wawruschka 2009, Frühmittelalterliche Siedlungsstrukturen in Niederösterreich, cat. 3.28","ruins":false,"uncertain":false,"x":21.3754,"z":-13.0417,"hx":21.3754,"hz":-13.0417,"houses":14},{"name":"Mistelbach, Krankenhaus","what":"Avar period settlement","where":"Mistelbach","type":"settlement","period":"avar","prec":"exact","place":"Mistelbach, under today’s hospital","status":"the sources I found describe a CEMETERY here, not a settlement","date":"Avar-period cemetery under the hospital (monograph 1996); listed as a settlement in your list","src":"Das awarische Gräberfeld von Mistelbach (UVW 1996); de.wikipedia: Mistelbach","ruins":false,"uncertain":false,"x":13.1361,"z":-36.6816,"hx":13.1361,"hz":-36.6816,"houses":14},{"name":"Pellendorf (Gaweinstal)","what":"Avar period settlement","where":"Pellendorf (Gaweinstal)","type":"settlement","period":"avar","prec":"locality","place":"Pellendorf, municipality of Gaweinstal","status":"confirmed","date":"Settlement occupied from the 7th to the 10th c.; 9th/10th-c. pottery like that of Great Moravian sites","src":"K. Kühtreiber 2019, Archeologické rozhledy 71","ruins":false,"uncertain":false,"x":14.8167,"z":-24.6722,"hx":14.8167,"hz":-24.6722,"houses":14},{"name":"Untersiebenbrunn, princely graves","what":"Migration period cemetery","where":"Untersiebenbrunn","type":"cemetery","period":"roman","prec":"locality","place":"Untersiebenbrunn (Marchfeld)","status":"confirmed","date":"Richly furnished graves of the early 5th c. (Migration period, not Roman), found 1910; finds in the Kunsthistorisches Museum","src":"Austria-Forum: Untersiebenbrunn","ruins":false,"uncertain":false,"x":22.9725,"z":-1.4639,"hx":22.7362,"hz":-1.2057,"houses":6}],"towns":[["Vindobona, former legionary fortress (Wien, 1st district)",-2.3847,3.3778],["Zivilstadt Vindobona (Wien, 3rd district)",-1.2873,4.9686],["Mödling",-9.0576,16.9905],["Leobersdorf",-14.0252,34.5002]],"roadLabels":[["Direction Carnuntum",24.0846,15.8805],["Direction Ovilava",-23.2888,-8.296],["Direction Scarbantia",-0.0091,37.6374],["Direction Virunum",-14.0994,39.1457]],"startView":{"lat":48.095,"lon":16.334,"distanceKm":33.5,"lookFromDeg":106,"tiltDeg":48.6,"cards":["Leobersdorf","Mödling"]},"fortress":{"x":-2.5865,"z":3.1183},"civilTown":{"x":-1.2873,"z":4.9686},"arrays":{"grid":["Uint16",0,81190],"trees":["Uint16",162380,55200],"bld":["Float32",272780,8312],"animals":["Float32",306028,1764],"gpos":["Int16",313084,21224],"gid":["Uint16",355532,10612],"gidx":["Uint16",376756,30009]}};

// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Every number is counted from the land's data (HISTOGENES_LAND, sets/land_meta.js, made by
// src/data/gen_land.mjs from src/source/), never typed in; src/test-data.mjs checks each against the source files.
const HISTOGENES_DATA = (() => {
  const L = HISTOGENES_LAND, S = L.sites;
  const count = f => S.filter(f).length;
  const widths = [35, 615];   // (checked against the source by the test: the narrowest and widest width_m)
  const plan = n => L.plans.find(p => p.name === n) || { n: 0 };
  const facts = {
    widthKm: Math.round(L.W * L.LT), heightKm: Math.round(L.H * L.LT),   // the map, west to east and north to south
    exag: L.exag,
    hmin: Math.round(L.hmin), hmax: Math.round(L.hmax),
    channels: L.counts.danube, danubeVerts: L.counts.danubeVerts, wMin: widths[0], wMax: widths[1],
    roads: L.counts.roads, roadsExt: L.counts.roadsExtended,
    conjectured: L.roads.filter(r => r.certainty === 'Conjectured').length,
    sites: S.length,
    roman: count(s => s.period === 'roman'), lombard: count(s => s.period === 'lombard'), avar: count(s => s.period === 'avar'),
    cemeteries: count(s => s.type === 'cemetery'),
    uncertain: count(s => s.uncertain || /not verified|NOT|CEMETERY|no published/i.test(s.status)),
    moedling: plan('Mödling').n, leobersdorf: plan('Leobersdorf').n, graves: L.counts.graves,
    trees: L.counts.trees, movers: L.counts.movers, boats: L.counts.boats, animals: L.counts.animals,
  };
  return { facts };
})();

// The land: the Danube's floodplain south to the edge of the Alps (the desktop page "From the Danube to the edge of the
// Alps", 3D_TerrainTour_terrain_only.html, rebuilt here) as a 3D map on a block of ground. Everything heavy is worked out
// ahead by src/data/gen_land.mjs; HISTOGENES_LAND (sets/land_meta.js) says where each part is:
//   - the terrain: a grid of today's heights (every 8th pixel of the elevation raster, raised 2.5 times as the page's),
//     coloured by data/ground.jpg (tints, shading, woodland, marsh, fields, villages), and over it, drawn sharp at any
//     distance from data/mask.png's distances, the Danube (its water moving, shallow at the banks) and the Roman roads
//   - trees, the villages' houses, Vindobona's ruins, the site pins by period, the two cemetery plans (every grave's
//     outline, raised over its cemetery and enlarged)
//   - the life: ox carts, riders and people on foot along the roads, boats on the wider arms, herds by the villages,
//     birds over the river, smoke from the chimneys. Each moves on a fixed path by the time alone (a story can be sought)
// Units: the scene's km (x east, z south, y up, heights raised by HISTOGENES_LAND.exag) times LAND_K, so the map's long
// side (80.7 km, north to south) is 2.2 set units, as a set should be (tools/packages/AUTHORING.md, section 3).
const LAND_K = 2.2 / (HISTOGENES_LAND.H * HISTOGENES_LAND.LT);
// a place by longitude and latitude in the scene's km (the generator's projection: Web Mercator pixels of the raster)
function landKm(lon, lat) {
  const M = HISTOGENES_LAND, N = Math.pow(2, M.zoom) * 256;
  const fx = (lon + 180) / 360 * N - M.X0, fy = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * N - M.Y0;
  return [(fx - M.W / 2) * M.LT, (fy - M.H / 2) * M.LT];
}
// the load: data/land.bin and the two pictures, fetched once in the load's steps (SETS.land.prep)
const LAND_LOAD = { started: false, left: 0, bin: null, tex: {}, err: [] };
function landArrays(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x31444e4c) throw new Error('data/land.bin: not a land file');
  const n = dv.getUint32(8, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, n))), o = 12 + n, A = {};
  const TYPES = { Int8: Int8Array, Uint8: Uint8Array, Int16: Int16Array, Uint16: Uint16Array, Uint32: Uint32Array, Float32: Float32Array };
  for (const k in head.arrays) { const [type, off, len] = head.arrays[k]; A[k] = new TYPES[type](buf, o + off, len); }
  return A;
}
// the periods, in the order the story brings them, and their colours (the page's)
const LAND_PERIODS = ['roman', 'lombard', 'avar'];

SETS.land = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('land');
  const M = HISTOGENES_LAND, A = LAND_LOAD.bin || {}, k = LAND_K, EX = M.exag;
  const lit = o => K.fade(set, new THREE.MeshLambertMaterial(o));
  const Y = new THREE.Vector3(0, 1, 0);

  // ---- the ground's height (scene km, raised) under a point (scene km), on the very triangles drawn
  const G = M.grid, GR = A.grid || new Uint16Array(G.nx * G.ny), HK = EX / 10000;
  function hAt(x, z) {
    const gi = clamp((x / M.LT + M.W / 2 - 0.5) / G.step, 0, G.nx - 1.0001), gj = clamp((z / M.LT + M.H / 2 - 0.5) / G.step, 0, G.ny - 1.0001);
    const i = gi | 0, j = gj | 0, u = gi - i, v = gj - j, o = j * G.nx + i;
    const h00 = GR[o], h10 = GR[o + 1], h01 = GR[o + G.nx], h11 = GR[o + G.nx + 1];
    const h = u + v <= 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
    return h * HK;
  }
  const HW = M.W * M.LT / 2, HH = M.H * M.LT / 2;

  // ---- the terrain: the grid (set units), its colour and the river and roads drawn by the shader
  const nV = G.nx * G.ny, pos = new Float32Array(nV * 3), uv = new Float32Array(nV * 2);
  for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) {
    const p = j * G.nx + i, fx = i * G.step + 0.5, fy = j * G.step + 0.5;
    pos[3 * p] = (fx - M.W / 2) * M.LT * k; pos[3 * p + 1] = GR[p] * HK * k; pos[3 * p + 2] = (fy - M.H / 2) * M.LT * k;
    uv[2 * p] = fx / M.W; uv[2 * p + 1] = 1 - fy / M.H;
  }
  const idx = new Uint32Array((G.nx - 1) * (G.ny - 1) * 6);
  let q = 0;
  for (let j = 0; j < G.ny - 1; j++) for (let i = 0; i < G.nx - 1; i++) {
    const a = j * G.nx + i, b = a + 1, c = a + G.nx, d = c + 1;
    idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d;
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  tg.setIndex(new THREE.BufferAttribute(idx, 1));
  tg.computeBoundingSphere();
  const texOr = (t, fallback) => {
    if (t) { t.anisotropy = Math.min(8, GL.renderer && GL.renderer.capabilities ? GL.renderer.capabilities.getMaxAnisotropy() : 1); t.needsUpdate = true; return t; }
    const d = new THREE.DataTexture(new Uint8Array(fallback), 1, 1, THREE.RGBFormat); d.needsUpdate = true; return d;
  };
  const ground = texOr(LAND_LOAD.tex.ground, [190, 196, 150]), mask = texOr(LAND_LOAD.tex.mask, [0, 0, 0]);
  if (LAND_LOAD.tex.mask) { mask.generateMipmaps = false; mask.minFilter = THREE.LinearFilter; mask.magFilter = THREE.LinearFilter; }
  const U = { uA: set.uA, uTime: K.U.uTime, uGround: { value: ground }, uMask: { value: mask }, uSize: { value: new THREE.Vector2(M.W, M.H) },
    uRoads: { value: 1 }, uGlow: { value: 0 }, uClouds: { value: 1 } };
  const terrainMat = K.solid(new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `
varying vec2 vUv; varying vec2 vF; varying vec3 vW;
uniform vec2 uSize;
void main() {
  vUv = uv; vF = vec2(uv.x, 1.0 - uv.y) * uSize;
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform float uA, uTime, uRoads, uGlow, uClouds; uniform sampler2D uGround, uMask;
varying vec2 vUv; varying vec2 vF; varying vec3 vW;
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x), mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec3 col = texture2D(uGround, vUv).rgb;
  vec3 m = texture2D(uMask, vUv).rgb;
  // how many raster pixels one screen pixel spans: fine detail only where a raster pixel is seen larger than a screen's
  vec2 fw = fwidth(vF); float span = max(fw.x, fw.y), near = 1.0 - smoothstep(0.35, 1.3, span);
  if (near > 0.0) {
    float lum = dot(col, vec3(0.3, 0.59, 0.11)), wood = smoothstep(0.02, 0.09, col.g - col.r) * (1.0 - smoothstep(0.32, 0.45, lum));
    float g = vn(vF * 4.0) * 0.6 + vn(vF * 9.0) * 0.4;
    col *= 1.0 + near * ((g - 0.5) * mix(0.10, 0.42, wood));
  }
  // the roads: a dark edge and a light core (the page's), from G's distance (64 a pixel, 128 at the edge, 2.6 px out)
  float sr = (m.g * 255.0 - 128.0) / 64.0, ar = max(fwidth(sr), 0.03);
  float edge = smoothstep(-ar, ar, sr), core = smoothstep(1.0 - ar, 1.0 + ar, sr);
  float rut = near > 0.0 ? 0.92 + 0.08 * vn(vF * vec2(7.0, 7.0)) : 1.0;
  col = mix(col, vec3(0.30, 0.22, 0.15), edge * 0.75 * uRoads);
  col = mix(col, vec3(0.94, 0.89, 0.76) * rut, core * uRoads);
  // the Danube from R's distance: shallow at the banks, deeper in the channel, small waves moving downstream, glints
  float sw = (m.r * 255.0 - 128.0) / 64.0, aw = max(fwidth(sw), 0.03), water = smoothstep(-aw, aw, sw);
  if (water > 0.0) {
    vec2 fl = vF - vec2(0.92, 0.39) * uTime * 2.2;
    float wv = vn(fl * 0.35) * 0.55 + vn(fl * 0.9 + vec2(3.1, 7.7)) * 0.3 + vn(vF * 1.7 + uTime * vec2(-0.6, 0.9)) * 0.15;
    float depth = smoothstep(0.0, 4.0, sw);
    vec3 wc = mix(vec3(0.42, 0.62, 0.66), vec3(0.20, 0.40, 0.55), depth);
    wc *= 0.9 + 0.22 * wv;
    wc += vec3(1.0, 0.98, 0.9) * smoothstep(0.80, 0.95, wv) * 0.35 * (0.4 + 0.6 * near);
    wc = mix(wc, vec3(0.86, 0.92, 0.9), (1.0 - smoothstep(0.0, 0.9, sw)) * 0.35);   // the waterline
    wc += vec3(0.25, 0.45, 0.55) * uGlow * (0.6 + 0.4 * sin(uTime * 2.0 - vF.x * 0.02));
    col = mix(col, wc, water);
  }
  // the shadows of clouds drifting over (slow, faint)
  float cl = vn(vF * 0.0045 + uTime * vec2(0.010, 0.004)) * 0.65 + vn(vF * 0.011 + uTime * vec2(0.016, 0.006)) * 0.35;
  col *= 1.0 - 0.08 * uClouds * smoothstep(0.52, 0.78, cl);
  gl_FragColor = vec4(col, uA);
}`,
    extensions: { derivatives: true },
  }));
  set.mats.push(terrainMat);
  const terrain = new THREE.Mesh(tg, terrainMat);
  set.group.add(terrain);
  // its sides down to a base, and the base
  {
    const ring = [];
    for (let i = 0; i < G.nx; i++) ring.push(i);
    for (let j = 1; j < G.ny; j++) ring.push(j * G.nx + G.nx - 1);
    for (let i = G.nx - 2; i >= 0; i--) ring.push((G.ny - 1) * G.nx + i);
    for (let j = G.ny - 2; j > 0; j--) ring.push(j * G.nx);
    ring.push(0);
    const base = -0.03, sp = new Float32Array(ring.length * 6), si = [];
    ring.forEach((p, n) => {
      sp.set([pos[3 * p], pos[3 * p + 1], pos[3 * p + 2], pos[3 * p], base, pos[3 * p + 2]], 6 * n);
      if (n < ring.length - 1) si.push(2 * n, 2 * n + 1, 2 * n + 2, 2 * n + 2, 2 * n + 1, 2 * n + 3);
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setIndex(si); sg.computeVertexNormals();
    set.group.add(new THREE.Mesh(sg, lit({ color: 0x5a4a38, side: THREE.DoubleSide })));
    const bot = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW * k, 2 * HH * k), lit({ color: 0x3a2f24, side: THREE.DoubleSide }));
    bot.rotation.x = Math.PI / 2; bot.position.y = base;
    set.group.add(bot);
  }

  // ---- shapes made of parts (km; +x forward), painted, merged: one draw a kind
  const part = (geo, color, o = {}) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    if (o.s) g.scale(o.s[0], o.s[1], o.s[2]);
    if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); }
    g.translate(o.x || 0, o.y || 0, o.z || 0);
    return K.paint(g, color);
  };
  const bx = (c, s, color) => part(new THREE.BoxGeometry(s[0], s[1], s[2]), color, { x: c[0], y: c[1], z: c[2] });
  const cyl = (r, h, color, o) => part(new THREE.CylinderGeometry(r, r, h, 7), color, o);
  const person = (x, z, cloth, sc = 1) => [cyl(0.011 * sc, 0.04 * sc, cloth, { x, y: 0.02 * sc, z }), part(new THREE.SphereGeometry(0.009 * sc, 6, 4), '#d9a77e', { x, y: 0.048 * sc, z })];
  const vcol = lit({ vertexColors: true });
  // an InstancedMesh of a shape, n at most, moved each frame (or once)
  function many(geo, n, mat, moving) {
    const m = new THREE.InstancedMesh(geo, mat || vcol, Math.max(1, n));
    m.count = n; m.frustumCulled = false;
    if (moving) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    set.group.add(m);
    return m;
  }
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), cc = new THREE.Color();
  // place instance i: at (x, z) km on the ground (+ dy km), turned by a (about y), scaled (sx, sy, sz) in km
  function put(mesh, i, x, z, dy, a, sx, sy, sz) {
    m4.compose(p3.set(x * k, (hAt(x, z) + dy) * k, z * k), qq.setFromAxisAngle(Y, a), s3.set(sx * k, sy * k, sz * k));
    mesh.setMatrixAt(i, m4);
  }

  // ---- the trees: broadleaf, conifer, poplar
  const TA = A.trees || new Uint16Array(0), nT = TA.length / 4;
  // (made by hand, flat faces: three's cones give two triangles a side even where the top closes)
  const spire = (rings) => {   // rings: [y, r] from the bottom up; n sides; the first and last r 0
    const n = 5, v = [];
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) {
      const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, [y0, r0] = rings[j], [y1, r1] = rings[j + 1];
      const P = (a, y, r) => [Math.cos(a) * r, y, -Math.sin(a) * r];
      if (r0 > 0) v.push(...P(a0, y0, r0), ...P(a1, y0, r0), ...P(r1 > 0 ? a1 : (a0 + a1) / 2, y1, r1));
      if (r1 > 0) v.push(...(r0 > 0 ? P(a0, y0, r0) : P((a0 + a1) / 2, y0, 0)), ...P(a1, y1, r1), ...P(a0, y1, r1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals();
    return K.paint(g, '#ffffff');
  };
  const crown = spire([[0, 0], [0.45, 1], [1, 0]]), cone = spire([[0, 1], [1, 0]]);
  const tcount = [0, 0, 0];
  for (let i = 0; i < nT; i++) tcount[TA[4 * i + 3]]++;
  const treeMat = lit({ vertexColors: true });   // (its own: instance colours; r128 keeps one program a material)
  const treeM = [many(crown, tcount[0], treeMat), many(cone, tcount[1], treeMat), many(cone, tcount[2], treeMat)];
  {
    const slot = [0, 0, 0];
    for (let i = 0; i < nT; i++) {
      const kind = TA[4 * i + 3], x = (TA[4 * i] / 16 - M.W / 2) * M.LT, z = (TA[4 * i + 1] / 16 - M.H / 2) * M.LT;
      const s = (TA[4 * i + 2] >> 8) / 100, g = (TA[4 * i + 2] & 255) / 255, a = g * 6.283, m = treeM[kind], j = slot[kind]++;
      if (kind === 0) { put(m, j, x, z, -0.006, a, 0.05 * s, 0.11 * s, 0.05 * s); cc.setRGB(0.12 + 0.08 * g, 0.29 + 0.13 * g, 0.12 + 0.05 * g); }
      else if (kind === 1) { put(m, j, x, z, -0.006, a, 0.036 * s, 0.13 * s, 0.036 * s); cc.setRGB(0.07 + 0.04 * g, 0.21 + 0.07 * g, 0.15 + 0.05 * g); }
      else { put(m, j, x, z, -0.006, a, 0.02 * s, 0.16 * s, 0.02 * s); cc.setRGB(0.24 + 0.08 * g, 0.38 + 0.1 * g, 0.16 + 0.04 * g); }
      m.setColorAt(j, cc);
    }
    for (const m of treeM) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  // ---- the buildings: walls (boxes) and roofs (thatch, tiles)
  const BA = A.bld || new Float32Array(0), nB = BA.length / 8;
  const WALL = ['#d8c9a6', '#a88a62', '#d8cdb5', '#c9bc9f', '#b9ad94', '#e2d8c3', '#e8e0cd', '#eeeae2', '#cfc6ae', '#efe6d2'];
  const boxG = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const roofG = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  let nRoof = 0;
  for (let i = 0; i < nB; i++) if (BA[8 * i + 6]) nRoof++;
  const walls = many(boxG, nB, lit({ color: 0xffffff })), roofM = many(roofG, nRoof, lit({ color: 0xffffff }));
  for (let i = 0, r = 0; i < nB; i++) {
    const o = 8 * i, x = BA[o], z = BA[o + 1], a = BA[o + 2], L = BA[o + 3], Wd = BA[o + 4], Hh = BA[o + 5], roof = BA[o + 6];
    put(walls, i, x, z, -0.004, a, L, Hh + 0.004, Wd);
    walls.setColorAt(i, cc.set(WALL[BA[o + 7] | 0]));
    if (roof) {
      const rh = roof === 1 ? 0.038 : 0.012 + 0.4 * Hh;
      put(roofM, r, x, z, Hh, a, L * 1.1, rh, Wd * 1.2);
      roofM.setColorAt(r++, cc.set(roof === 1 ? (i % 3 ? '#8a6a3e' : '#9b7b48') : '#a5573c'));
    }
  }
  walls.instanceMatrix.needsUpdate = roofM.instanceMatrix.needsUpdate = true;
  if (walls.instanceColor) walls.instanceColor.needsUpdate = true;
  if (roofM.instanceColor) roofM.instanceColor.needsUpdate = true;

  // ---- the sites: a pin each, its head round (a settlement, fort or villa) or a block (a cemetery), in its period's
  // colour; a pin for a site the sources do not confirm for the time (uncertain) is paler. Shown by period
  // (land_roman, land_lombard, land_avar); each grows out of the ground
  const SITES = M.sites, nS = SITES.length, PIN = 0.6;
  const pinG = cyl(0.016, 1, '#ffffff', { y: 0.5 });
  const headR = part(new THREE.SphereGeometry(0.095, 10, 6), '#ffffff'), headC = part(new THREE.BoxGeometry(0.14, 0.14, 0.14), '#ffffff', { r: [0, Math.PI / 4, 0] });
  const pins = many(pinG, nS, lit({ color: 0x3a3a3a }), true), heads = many(headR, nS, null, true), headsC = many(headC, nS, null, true);
  const headMat = lit({ color: 0xffffff });
  heads.material = headsC.material = headMat;
  const sitePer = new Uint8Array(nS), siteGy = new Float32Array(nS);
  SITES.forEach((s, i) => {
    sitePer[i] = Math.max(0, LAND_PERIODS.indexOf(s.period));
    siteGy[i] = hAt(s.x, s.z);
    cc.set(M.colours[s.period] || '#888888');
    if (s.uncertain) cc.lerp(new THREE.Color(1, 1, 1), 0.45);   // (made once, at build)
    heads.setColorAt(i, cc); headsC.setColorAt(i, cc);
  });
  if (heads.instanceColor) heads.instanceColor.needsUpdate = true;
  if (headsC.instanceColor) headsC.instanceColor.needsUpdate = true;
  const pinShow = new Float32Array(nS);
  function placePins(S) {
    for (let i = 0; i < nS; i++) {
      const per = sitePer[i], v = clamp(per === 0 ? S.land_roman : per === 1 ? S.land_lombard : S.land_avar, 0, 1) * clamp(S.land_sites, 0, 1);
      const e = v * v * (3 - 2 * v), s = SITES[i], sel = i === Math.round(S.land_sel) ? 1.5 : 1, top = (siteGy[i] + PIN * e) * k;
      pinShow[i] = e;
      m4.compose(p3.set(s.x * k, siteGy[i] * k, s.z * k), qq.identity(), s3.set(k * (e > 0.01 ? 1 : 0), PIN * e * k + 1e-6, k * (e > 0.01 ? 1 : 0)));
      pins.setMatrixAt(i, m4);
      const cem = s.type === 'cemetery', hs = e * sel * k;
      m4.compose(p3.set(s.x * k, top, s.z * k), qq.identity(), s3.set(hs, hs, hs));
      (cem ? headsC : heads).setMatrixAt(i, m4);
      m4.compose(p3.set(0, -10, 0), qq.identity(), s3.set(0, 0, 0));
      (cem ? heads : headsC).setMatrixAt(i, m4);
    }
    pins.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = headsC.instanceMatrix.needsUpdate = true;
  }

  // ---- the cemetery plans: each cemetery's graves, raised over it on a round board MAG times their size, with a stem
  // down to the ground and a ring pulsing about the site; land_graves brings them in (the graves come in one by one)
  const MAG = 40, PLAN_Y = 3.2, plans = [];
  const GP = A.gpos || new Int16Array(0), GI = A.gid || new Uint16Array(0), GX = A.gidx || new Uint16Array(0);
  const graveMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uShow: { value: 0 } },
    vertexShader: `attribute float aG; varying float vG; void main() { vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uA, uShow; varying float vG;
void main() { float a = smoothstep(vG - 0.02, vG, uShow * 1.02); if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.78, 0.70, 0.52), vec3(0.30, 0.19, 0.12), a), uA); }`,
  });
  set.mats.push(graveMat);
  for (const P of M.plans) {
    const g = new THREE.Group(), y0 = hAt(P.x, P.z), sc = MAG / 1000;
    g.position.set(P.x * k, (y0 + PLAN_Y) * k, P.z * k);
    set.group.add(g);
    const R = P.r * 1.08 * sc;
    const board = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.05, 48).translate(0, -0.025, 0), lit({ color: 0x8c7a58 }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 6, 64).rotateX(Math.PI / 2), lit({ color: 0x8a2433 }));
    board.scale.setScalar(k); board.position.y = 0; rim.scale.setScalar(k);
    // the graves: this plan's triangles (vertices in decimetres about the middle)
    const tri0 = P.tri0, nTri = P.tris, vs = new Float32Array(nTri * 9), ag = new Float32Array(nTri * 3);
    for (let t = 0; t < nTri * 3; t++) {
      const v = GX[tri0 + t];   // (tri0: the plan's first index in gidx)
      vs[3 * t] = GP[2 * v] / 10 * sc * k; vs[3 * t + 1] = 0.004 * k; vs[3 * t + 2] = GP[2 * v + 1] / 10 * sc * k;
      ag[t] = GI[v] / P.n;
    }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.BufferAttribute(vs, 3)); gg.setAttribute('aG', new THREE.BufferAttribute(ag, 1));
    const graves = new THREE.Mesh(gg, graveMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6).translate(0, 0.5, 0), lit({ color: 0x8a2433 }));
    stem.scale.set(k, PLAN_Y * k, k); stem.position.y = -PLAN_Y * k;
    g.add(board, rim, graves, stem);
    const ringM = K.fade(set, new THREE.MeshBasicMaterial({ color: 0xcc2b3e, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2), ringM);
    ring.position.set(P.x * k, (y0 + 0.02) * k, P.z * k);
    set.group.add(ring);
    plans.push({ g, ring, ringM, P });
  }

  // ---- the life
  const LIFE = 1.0;
  // the paths (km), with each point's distance along it
  const mkPath = p => { const n = p.length, xs = new Float32Array(n), zs = new Float32Array(n), cum = new Float32Array(n); for (let i = 0; i < n; i++) { xs[i] = p[i][0]; zs[i] = p[i][1]; cum[i] = i ? cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]) : 0; } return { xs, zs, cum, len: cum[n - 1] }; };
  const roadP = M.roadPaths.map(mkPath), rivP = M.rivPaths.map(mkPath);
  const at = { x: 0, z: 0, a: 0 };
  function along(P, s) {
    let i = 1;
    while (i < P.cum.length - 1 && P.cum[i] < s) i++;
    const f = clamp((s - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]), 0, 1);
    at.x = P.xs[i - 1] + (P.xs[i] - P.xs[i - 1]) * f; at.z = P.zs[i - 1] + (P.zs[i] - P.zs[i - 1]) * f;
    at.a = Math.atan2(-(P.zs[i] - P.zs[i - 1]), P.xs[i] - P.xs[i - 1]);
  }
  const ox = (x) => [bx([x + 0.155, 0.05, 0], [0.085, 0.045, 0.04], '#d9cdb8'), bx([x + 0.155, 0.014, 0], [0.07, 0.028, 0.03], '#7d6e5c'), bx([x + 0.21, 0.062, 0], [0.032, 0.03, 0.03], '#c9bca6'),
    bx([x + 0.215, 0.085, 0.012], [0.006, 0.016, 0.004], '#e8e0cc'), bx([x + 0.215, 0.085, -0.012], [0.006, 0.016, 0.004], '#e8e0cc')];
  const horse = (col) => [bx([0, 0.06, 0], [0.085, 0.034, 0.03], col), bx([0, 0.022, 0], [0.07, 0.044, 0.022], '#3a2a1c'), bx([0.045, 0.085, 0], [0.022, 0.04, 0.02], col), bx([0.065, 0.1, 0], [0.036, 0.018, 0.018], col)];
  const wheel = (x, z) => part(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 10), '#4f3a26', { x, y: 0.026, z, r: [Math.PI / 2, 0, 0] });
  const SHAPES = {
    cart: K.merge([bx([0, 0.05, 0], [0.12, 0.035, 0.065], '#9a7448'), bx([0, 0.075, 0], [0.11, 0.02, 0.06], '#d9c38a'), bx([0.085, 0.045, 0], [0.06, 0.008, 0.008], '#6b4e30'),
      ...ox(0), wheel(0, 0.04), wheel(0, -0.04), ...person(0.06, 0.03, '#6b5a45')]),
    rider: K.merge([...horse('#6b4a2e'), ...person(0, 0, '#8a3b2a').map(g => g.translate(0, 0.07, 0))]),
    walkers: K.merge([...person(0, 0.012, '#7a6a4a'), ...person(-0.035, -0.012, '#5a6a7a'), bx([-0.035, 0.05, -0.024], [0.02, 0.024, 0.014], '#8a6a3c')]),
    boat: K.merge([bx([0, 0.008, 0], [0.15, 0.016, 0.045], '#7a5534'), bx([0.08, 0.012, 0], [0.02, 0.012, 0.03], '#6a4a2c'), ...person(0.02, 0, '#7a6a4a'), ...person(-0.04, 0, '#5a5a6a')]),
    barge: K.merge([bx([0, 0.01, 0], [0.24, 0.02, 0.07], '#6e4c2e'), bx([0.02, 0.03, 0], [0.09, 0.022, 0.05], '#c8ad86'), bx([-0.04, 0.09, 0], [0.005, 0.16, 0.005], '#4a3a2a'),
      bx([-0.04, 0.11, 0.004], [0.06, 0.08, 0.003], '#efe6d0'), ...person(-0.1, 0, '#7a6a4a')]),
    sheep: K.merge([bx([0, 0.024, 0], [0.045, 0.026, 0.03], '#f1ebe0'), bx([0, 0.006, 0], [0.034, 0.012, 0.02], '#4a4038'), bx([0.028, 0.03, 0], [0.018, 0.016, 0.016], '#3c342e')]),
    cattle: K.merge([bx([0, 0.05, 0], [0.075, 0.03, 0.026], '#7a4a2a'), bx([0, 0.018, 0], [0.062, 0.036, 0.02], '#5a3620'), bx([0.036, 0.07, 0], [0.02, 0.03, 0.018], '#7a4a2a'), bx([0.054, 0.08, 0], [0.032, 0.016, 0.016], '#6a3e22')]),
    herder: K.merge([...person(0, 0, '#6b5a45', 1.1), bx([0.014, 0.04, 0.012], [0.004, 0.075, 0.004], '#5a3e24')]),
    bird: K.paint(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0.02, 0, 0, -0.01, 0.012, 0.05, -0.004, 0, 0, 0.02, 0, 0, -0.004, 0, 0, -0.01, 0.012, -0.05]), 3)), '#2c2a28'),
  };
  SHAPES.bird.computeVertexNormals();
  const MV = M.movers, nMv = MV.length, BT = M.boats, nBt = BT.length, AN = A.animals || new Float32Array(0), nAn = AN.length / 6;
  const kindsOf = (list, i, K0) => list.filter(m => m[3] === K0).length;
  const mvMesh = [many(SHAPES.cart, kindsOf(MV, 3, 0), null, true), many(SHAPES.rider, kindsOf(MV, 3, 1), null, true), many(SHAPES.walkers, kindsOf(MV, 3, 2), null, true)];
  const btMesh = [many(SHAPES.boat, kindsOf(BT, 3, 0), null, true), many(SHAPES.barge, kindsOf(BT, 3, 1), null, true)];
  let nA = [0, 0, 0];
  for (let i = 0; i < nAn; i++) nA[AN[6 * i + 5]]++;
  const anMesh = [many(SHAPES.sheep, nA[0], null, true), many(SHAPES.cattle, nA[1], null, true), many(SHAPES.herder, nA[2], null, true)];
  const FL = M.flocks, nBird = FL.reduce((a, f) => a + f.n, 0);
  const birdMat = lit({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
  const birds = many(SHAPES.bird, nBird, birdMat, true);
  const mvSlot = new Uint16Array(nMv), btSlot = new Uint16Array(nBt), anSlot = new Uint16Array(nAn);
  { const c = [0, 0, 0]; MV.forEach((m, i) => { mvSlot[i] = c[m[3]]++; }); }
  { const c = [0, 0]; BT.forEach((b, i) => { btSlot[i] = c[b[3]]++; }); }
  { const c = [0, 0, 0]; for (let i = 0; i < nAn; i++) anSlot[i] = c[AN[6 * i + 5]]++; }
  const ends = (s, L) => clamp(Math.min(s, L - s) / 0.35, 0, 1);
  function placeLife(t, show) {
    const sc = LIFE * show;
    for (let i = 0; i < nMv; i++) {
      const m = MV[i], P = roadP[m[0]], L = P.len, v = m[2];
      let s = (m[1] + Math.abs(v) * t) % L;
      if (v < 0) s = L - s;
      along(P, s);
      const f = ends(s, L) * sc, a = v < 0 ? at.a + Math.PI : at.a;
      put(mvMesh[m[3]], mvSlot[i], at.x, at.z, 0, a, f, f, f);
    }
    for (let i = 0; i < nBt; i++) {
      const b = BT[i], P = rivP[b[0]], L = P.len, v = b[2];
      let s = (b[1] + Math.abs(v) * t) % L;
      if (v < 0) s = L - s;
      along(P, s);
      const f = ends(s, L) * sc, rock = Math.sin(t * 1.3 + i) * 0.04;
      put(btMesh[b[3]], btSlot[i], at.x, at.z, 0.002, (v < 0 ? at.a + Math.PI : at.a) + rock, f, f, f);
    }
    for (let i = 0; i < nAn; i++) {
      const o = 6 * i, h = M.herds[AN[o]], pace = AN[o + 3], ph = AN[o + 4] + h.ph;
      const cx = h.x + 0.05 * Math.cos(t * 0.02 + h.ph), cz = h.z + 0.05 * Math.sin(t * 0.017 + h.ph);
      const w = t * pace * 0.35 + ph, x = cx + AN[o + 1] + 0.025 * Math.cos(w), z = cz + AN[o + 2] + 0.018 * Math.sin(w * 1.3);
      const a = Math.atan2(-(0.018 * 1.3 * Math.cos(w * 1.3)), -0.025 * Math.sin(w)) + 0.4 * Math.sin(t * 0.7 + ph);
      put(anMesh[AN[o + 5]], anSlot[i], x, z, 0, a, sc, sc, sc);
    }
    let b = 0;
    for (const f of FL) {
      const ang = f.ph + f.w * t, cx = f.x + f.r * Math.cos(ang), cz = f.z + f.r * Math.sin(ang), dir = f.w > 0 ? 1 : -1;
      const hx = -Math.sin(ang) * dir, hz = Math.cos(ang) * dir, a = Math.atan2(-hz, hx), gy = hAt(f.x, f.z) + f.y;
      for (let j = 0; j < f.n; j++) {
        const row = Math.ceil(j / 2), side = j === 0 ? 0 : j % 2 ? 1 : -1, back = row * 0.09, off = side * row * 0.07;
        const x = cx - hx * back - hz * off, z = cz - hz * back + hx * off, flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 7 + j * 0.7 + f.ph));
        m4.compose(p3.set(x * k, (gy + 0.02 * Math.sin(t * 2 + j)) * k, z * k), qq.setFromAxisAngle(Y, a), s3.set(1.6 * sc * k, 1.6 * flap * sc * k, 1.6 * sc * k));
        birds.setMatrixAt(b++, m4);
      }
    }
    for (const m of mvMesh) m.instanceMatrix.needsUpdate = true;
    for (const m of btMesh) m.instanceMatrix.needsUpdate = true;
    for (const m of anMesh) m.instanceMatrix.needsUpdate = true;
    birds.instanceMatrix.needsUpdate = true;
  }
  // the smoke: puffs rising from each chimney, drifting with the wind (east), growing and fading
  const SM = M.smoke, PUFF = 6, nP = SM.length * PUFF, sg = K.pointsGeo(nP);
  const SP = sg.attributes.position.array, SZ = sg.attributes.aSize.array, SAa = sg.attributes.aA.array, smY = new Float32Array(SM.length);
  SM.forEach(([x, z], i) => { smY[i] = hAt(x, z) + 0.05; for (let j = 0; j < PUFF; j++) sg.attributes.aCol.array.set([0.93, 0.92, 0.9], 3 * (i * PUFF + j)); });
  const smoke = new THREE.Points(sg, K.points(set, { additive: false }));
  smoke.frustumCulled = false;
  set.group.add(smoke);
  function placeSmoke(t, show) {
    for (let i = 0; i < SM.length; i++) for (let j = 0; j < PUFF; j++) {
      const p = i * PUFF + j, age = ((t * 0.09 + j / PUFF + i * 0.137) % 1 + 1) % 1;
      SP[3 * p] = (SM[i][0] + age * 0.22 + 0.02 * Math.sin(t + j)) * k; SP[3 * p + 1] = (smY[i] + age * 0.42) * k; SP[3 * p + 2] = (SM[i][1] - age * 0.06) * k;
      SZ[p] = (0.035 + 0.11 * age) * k; SAa[p] = 0.55 * Math.sin(Math.PI * Math.min(1, age * 1.2)) * show;
    }
    sg.attributes.position.needsUpdate = sg.attributes.aSize.needsUpdate = sg.attributes.aA.needsUpdate = true;
  }

  // ---- places for the camera, the labels and the sounds (set units)
  const pt = (x, z, dy = 0) => [x * k, (hAt(x, z) + dy) * k, z * k];
  const ll = (lon, lat, dy) => { const [x, z] = landKm(lon, lat); return pt(x, z, dy); };
  // a view onto a point: looked at from the compass bearing B (degrees, 0 from the north, 90 from the east), el degrees
  // above the horizon, from d km
  const view = (x, z, B, el, d, dy = 0) => { const p = pt(x, z, dy); return [180 - B, el, d * k, p[0], p[1], p[2]]; };
  const vll = (lon, lat, B, el, d) => { const [x, z] = landKm(lon, lat); return view(x, z, B, el, d); };
  const town = (i) => M.towns[i];
  const plan = name => M.plans.find(p => p.name === name) || M.plans[0];
  const PM = plan('Mödling'), PL = plan('Leobersdorf');
  const longest = rivP.reduce((a, p, i) => (p.len > rivP[a].len ? i : a), 0), RP = rivP[longest];
  const rMid = (() => { along(RP, RP.len * 0.35); return [at.x, at.z]; })();
  const anchors = {
    centre: [0, 0.03, 0],
    danube: pt(rMid[0], rMid[1], 0.4),
    fortress: pt(M.fortress.x, M.fortress.z, 0.35), civil: pt(M.civilTown.x, M.civilTown.z, 0.35),
    moedling: pt(PM.x, PM.z, PLAN_Y + 1.2), leobersdorf: pt(PL.x, PL.z, PLAN_Y + 1.2),
  };
  M.towns.forEach((tw, i) => { anchors['town' + i] = pt(tw[1], tw[2], 0.5); });
  M.roadLabels.forEach((r, i) => { anchors['dir' + i] = pt(r[1], r[2], 0.35); });
  SITES.forEach((s, i) => { anchors['site' + i] = pt(s.x, s.z, PIN + 0.35); });
  const labels = [
    ...M.towns.map((tw, i) => ({ text: () => [tw[0].split(' (')[0], tw[0].includes('(') ? tw[0].slice(tw[0].indexOf('(')) : ''], at: 'town' + i, cls: 'amb', alpha: S => clamp(S.land_towns, 0, 1) })),
    ...M.roadLabels.map((r, i) => ({ text: () => [r[0], ''], at: 'dir' + i, cls: '', alpha: S => clamp(S.land_dirs, 0, 1) * clamp(S.land_roads, 0, 1) })),
    { text: () => [T('place.danube'), ''], at: 'danube', cls: 'cyn', alpha: S => clamp(S.land_river, 0, 1) },
    { text: () => [T('place.moedling'), T('place.graves', num(PM.n))], at: 'moedling', cls: 'mag', alpha: S => clamp(S.land_graves * 2 - 1, 0, 1) },
    { text: () => [T('place.leobersdorf'), T('place.graves', num(PL.n))], at: 'leobersdorf', cls: 'mag', alpha: S => clamp(S.land_graves * 2 - 1, 0, 1) },
  ];
  // the keepOut floor: the camera stays above the ground
  const out = [0, 0, 0];

  return Object.assign(set, {
    // land_life: the movers, herds, birds and smoke; land_trees; land_roads: the roads' strength; land_river: the
    // Danube's name; land_glow: the river lit; land_towns, land_dirs: the town and direction labels; land_sites and a
    // period each (land_roman, land_lombard, land_avar): the pins; land_graves: the cemetery plans; land_sel: the site
    // picked (-1 none; a step param); land_clouds: the clouds' shadows
    params: { land_a: 1, land_life: 1, land_trees: 1, land_roads: 1, land_river: 0, land_glow: 0, land_towns: 0, land_dirs: 0,
      land_sites: 1, land_roman: 1, land_lombard: 1, land_avar: 1, land_graves: 0, land_sel: -1, land_clouds: 1 },
    update(S, t) {
      U.uRoads.value = clamp(S.land_roads, 0, 1); U.uGlow.value = clamp(S.land_glow, 0, 1); U.uClouds.value = clamp(S.land_clouds, 0, 1);
      const tv = clamp(S.land_trees, 0, 1);
      for (const m of treeM) m.visible = tv > 0.02;
      const life = clamp(S.land_life, 0, 1), lv = life > 0.01;
      for (const m of mvMesh) m.visible = lv;
      for (const m of btMesh) m.visible = lv;
      for (const m of anMesh) m.visible = lv;
      birds.visible = smoke.visible = lv;
      if (lv) { placeLife(t, life); placeSmoke(t, life); }
      placePins(S);
      const gv = clamp(S.land_graves, 0, 1), ge = gv * gv * (3 - 2 * gv);
      graveMat.uniforms.uShow.value = clamp(gv * 1.6 - 0.45, 0, 1);
      for (let i = 0; i < plans.length; i++) {
        const p = plans[i];
        p.g.visible = ge > 0.01; p.g.scale.setScalar(Math.max(0.001, ge));
        const ph = (t * 0.45 + i * 0.5) % 1;
        p.ring.visible = ge > 0.01; p.ring.scale.setScalar((0.25 + 0.9 * ph) * k); p.ringM.userData.base = 0.8 * (1 - ph) * ge;
      }
    },
    anchors,
    labels,
    cam: {
      default: view(0, 0, 180, 50, 125),
      start: vll(M.startView.lon, M.startView.lat, M.startView.lookFromDeg, 90 - M.startView.tiltDeg, M.startView.distanceKm),
      top: view(0, 0, 180, 84, 118),
      north: view(0, -16, 170, 38, 62),
      danube: vll(16.36, 48.26, 160, 32, 24),
      gate: vll(16.31, 48.31, 120, 30, 12),
      roads: vll(16.34, 48.08, 175, 46, 62),
      vindobona: view(M.fortress.x + 0.25, M.fortress.z + 0.45, 165, 38, 3.6),
      sites: vll(16.36, 48.12, 170, 52, 78),
      graves: view((PM.x + PL.x) / 2, (PM.z + PL.z) / 2, 95, 30, 30, 2.4),
      moedling: view(PM.x, PM.z, 110, 34, 10, 3.2),
      leobersdorf: view(PL.x, PL.z, 100, 34, 9, 3.2),
    },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole map'], ['start', 'Mödling and Vienna'], ['danube', 'Danube'], ['gate', 'Vienna Gate'],
      ['vindobona', 'Vindobona'], ['moedling', 'Mödling'], ['leobersdorf', 'Leobersdorf'], ['north', 'North'], ['top', 'From above']] }],
    explore() { return { land_towns: 1, land_river: 1, land_glow: 0 }; },
    // the camera stays above the ground (p in set units)
    keepOut(p) {
      const x = p[0] / k, z = p[2] / k;
      if (Math.abs(x) > HW || Math.abs(z) > HH) return p;
      const floor = (hAt(x, z) + 0.25) * k;
      if (p[1] >= floor) return p;
      out[0] = p[0]; out[1] = floor; out[2] = p[2];
      return out;
    },
    api: () => ({ sites: SITES, pinShow, pinTop: (i, o) => { o[0] = SITES[i].x * k; o[1] = (siteGy[i] + PIN * pinShow[i]) * k; o[2] = SITES[i].z * k; return o; }, hAt, k }),
  });
};
// the land's file and pictures, fetched once, in the load's steps (buildSet runs this again until it says done)
SETS.land.prep = function () {
  const L = LAND_LOAD;
  if (!L.started) {
    L.started = true; L.left = 3;
    fetch(pkgUrl('data/land.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(b => { L.bin = landArrays(b); }).catch(e => { L.err.push('data/land.bin: ' + e); console.warn('histogenes: data/land.bin not loaded', e); })
      .then(() => { L.left--; });
    for (const [key, file] of [['ground', 'data/ground.jpg'], ['mask', 'data/mask.png']]) {
      new THREE.TextureLoader().load(pkgUrl(file), t => { L.tex[key] = t; L.left--; }, undefined, e => { L.err.push(file); console.warn('histogenes: no ' + file, e); L.left--; });
    }
  }
  return L.left <= 0;
};

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"The land","a":0,"b":22},{"key":"danube","name":"Danube","a":22,"b":46},{"key":"roads","name":"Roads","a":46,"b":70},{"key":"vindobona","name":"Vindobona","a":70,"b":94},{"key":"periods","name":"Sites","a":94,"b":120},{"key":"graves","name":"Cemeteries","a":120,"b":146},{"key":"end","name":"Explore","a":146,"b":158}],"start":{"land_life":1,"land_trees":1,"land_roads":0.2,"land_river":0,"land_glow":0,"land_towns":0,"land_dirs":0,"land_sites":0,"land_roman":0,"land_lombard":0,"land_avar":0,"land_graves":0,"land_sel":-1,"land_clouds":1},"ev":[{"t":0,"on":"camera","what":"cam","set":"land","view":"default","spin":-25},{"t":0.2,"on":"land","what":"show","dur":2.5},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"sound","what":"cue","name":"rise","set":"land","at":"centre","opt":{"dur":5,"gain":0.3},"note":"the land comes in"},{"t":4,"on":"panel","what":"line","line":"title.map","dur":8},{"t":7,"on":"land_towns","what":"ramp","dur":2,"from":0,"to":1},{"t":10,"on":"camera","what":"cam","set":"land","view":"start","spin":0},{"t":12,"on":"panel","what":"line","line":"title.life"},{"t":15,"on":"panel","what":"line","line":"title.credits"},{"t":20,"on":"camera","what":"cam","set":"land","view":"start","spin":6,"ease":"spin"},{"t":22,"on":"camera","what":"cam","set":"land","view":"danube","spin":-8},{"t":22.6,"on":"panel","what":"line","line":"danube.title"},{"t":23,"on":"land_river","what":"ramp","dur":2,"from":0,"to":1},{"t":23,"on":"land_glow","what":"ramp","dur":2.5,"from":0,"to":1},{"t":23,"on":"sound","what":"cue","name":"rush","set":"land","at":"danube","opt":{"dur":5,"gain":0.3},"note":"the river"},{"t":23.5,"on":"panel","what":"line","line":"danube.channels"},{"t":30,"on":"panel","what":"line","line":"danube.braided","dur":7},{"t":33,"on":"land_glow","what":"ramp","dur":3,"from":1,"to":0},{"t":36,"on":"camera","what":"cam","set":"land","view":"gate","spin":0},{"t":37,"on":"panel","what":"line","line":"danube.gate"},{"t":44,"on":"camera","what":"cam","set":"land","view":"gate","spin":8,"ease":"spin"},{"t":44,"on":"land_river","what":"ramp","dur":2,"from":1,"to":0},{"t":46,"on":"camera","what":"cam","set":"land","view":"roads","spin":-10},{"t":46.6,"on":"panel","what":"line","line":"roads.title"},{"t":47,"on":"land_roads","what":"ramp","dur":3,"from":0.2,"to":1},{"t":47.5,"on":"panel","what":"line","line":"roads.lines"},{"t":49,"on":"land_dirs","what":"ramp","dur":2,"from":0,"to":1},{"t":49,"on":"sound","what":"cue","name":"step","set":"land","at":"centre","opt":{"dur":3,"gain":0.3},"note":"the roads"},{"t":55,"on":"panel","what":"line","line":"roads.dashed","dur":7},{"t":62,"on":"panel","what":"line","line":"roads.carts"},{"t":67,"on":"camera","what":"cam","set":"land","view":"roads","spin":6,"ease":"spin"},{"t":68,"on":"land_dirs","what":"ramp","dur":2,"from":1,"to":0},{"t":70,"on":"camera","what":"cam","set":"land","view":"vindobona","spin":-10},{"t":70.6,"on":"panel","what":"line","line":"vindobona.title"},{"t":71.5,"on":"panel","what":"line","line":"vindobona.fortress"},{"t":72,"on":"sound","what":"cue","name":"knock","set":"land","at":"fortress","opt":{"dur":3,"gain":0.3},"note":"the ruins"},{"t":78,"on":"panel","what":"line","line":"vindobona.late","dur":8},{"t":86,"on":"panel","what":"line","line":"vindobona.civil"},{"t":88,"on":"panel","what":"line","line":"vindobona.drawn"},{"t":92,"on":"camera","what":"cam","set":"land","view":"vindobona","spin":25,"ease":"spin"},{"t":94,"on":"camera","what":"cam","set":"land","view":"sites","spin":-8},{"t":94.6,"on":"panel","what":"line","line":"periods.title"},{"t":95,"on":"land_sites","what":"ramp","dur":1,"from":0,"to":1},{"t":95,"on":"land_towns","what":"ramp","dur":2,"from":1,"to":0},{"t":95.5,"on":"panel","what":"line","line":"periods.intro"},{"t":98,"on":"land_roman","what":"ramp","dur":3,"from":0,"to":1},{"t":98,"on":"panel","what":"line","line":"periods.roman"},{"t":98,"on":"sound","what":"cue","name":"ping","set":"land","at":"fortress","opt":{"gain":0.3},"note":"late Roman"},{"t":104,"on":"land_lombard","what":"ramp","dur":3,"from":0,"to":1},{"t":104,"on":"panel","what":"line","line":"periods.lombard"},{"t":110,"on":"land_avar","what":"ramp","dur":3,"from":0,"to":1},{"t":110,"on":"panel","what":"line","line":"periods.avar"},{"t":110,"on":"sound","what":"cue","name":"patter","set":"land","at":"moedling","opt":{"dur":3,"gain":0.3},"note":"the Avar sites"},{"t":115,"on":"panel","what":"line","line":"periods.note"},{"t":118,"on":"camera","what":"cam","set":"land","view":"sites","spin":6,"ease":"spin"},{"t":120,"on":"camera","what":"cam","set":"land","view":"graves","spin":-6},{"t":120.6,"on":"panel","what":"line","line":"graves.title"},{"t":121,"on":"land_graves","what":"ramp","dur":6,"from":0,"to":1},{"t":121,"on":"land_lombard","what":"ramp","dur":2,"from":1,"to":0.4},{"t":121,"on":"land_roman","what":"ramp","dur":2,"from":1,"to":0.4},{"t":121.5,"on":"panel","what":"line","line":"graves.two"},{"t":122,"on":"sound","what":"cue","name":"grow","set":"land","at":"moedling","opt":{"dur":5,"gain":0.35},"note":"the graves come in"},{"t":128,"on":"camera","what":"cam","set":"land","view":"moedling","spin":0},{"t":128,"on":"panel","what":"line","line":"graves.dates","dur":8},{"t":136,"on":"camera","what":"cam","set":"land","view":"leobersdorf","spin":0},{"t":136,"on":"panel","what":"line","line":"graves.dna"},{"t":144,"on":"camera","what":"cam","set":"land","view":"leobersdorf","spin":10,"ease":"spin"},{"t":146,"on":"camera","what":"cam","set":"land","view":"start","spin":-6},{"t":146,"on":"land_lombard","what":"ramp","dur":2,"from":0.4,"to":1},{"t":146,"on":"land_roman","what":"ramp","dur":2,"from":0.4,"to":1},{"t":146,"on":"land_towns","what":"ramp","dur":2,"from":0,"to":1},{"t":146.6,"on":"panel","what":"line","line":"end.title"},{"t":147.5,"on":"panel","what":"line","line":"end.text"},{"t":151,"on":"panel","what":"line","line":"end.explore"},{"t":153,"on":"panel","what":"line","line":"end.go"},{"t":158,"on":"camera","what":"cam","set":"land","view":"start","spin":10,"ease":"spin"}],"fp":"8f622bb9","narration":{"sync":[[0,0],[158,158]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"The land"},"ch.danube":{"en":"Danube"},"ch.roads":{"en":"Roads"},"ch.vindobona":{"en":"Vindobona"},"ch.periods":{"en":"Sites"},"ch.graves":{"en":"Cemeteries"},"ch.end":{"en":"Explore"},"title.lede":{"en":"From the Danube to the edge of the Alps: the land about Vienna from late Roman times to the Avars"},"title.map":{"en":"{0} by {1} km of today's relief, its heights raised {2} times. The Danube, the Roman roads and the sites are drawn from the data."},"title.life":{"en":"The woods, marshes, fields, villages, people and animals are decoration, not data."},"title.credits":{"en":"Elevation: Mapzen / AWS Terrain Tiles (open data). Danube, roads, sites and graves: the HistoGenes maps."},"danube.title":{"en":"The Danube"},"danube.channels":{"en":"Its course here is a reconstruction: {0} channels, each with its own width, from {1} to {2} m."},"danube.braided":{"en":"Before it was regulated, the river split into many arms across a wide floodplain of gravel banks, woods and marsh."},"danube.gate":{"en":"At the Vienna Gate it leaves the hills and spreads out across the plain to the east."},"roads.title":{"en":"Roman roads"},"roads.lines":{"en":"{0} roads of the Roman network: west along the Danube, east to Carnuntum and south by Aquae, today's Baden."},"roads.dashed":{"en":"{0} of their courses are conjectured. {1} run on as dashed lines to the map's edge, towards Carnuntum, Scarbantia and Virunum."},"roads.carts":{"en":"Ox carts, riders and people on foot travel them, to show the roads in use."},"vindobona.title":{"en":"Vindobona"},"vindobona.fortress":{"en":"The legionary fortress stood by the Danube, where Vienna's first district is today."},"vindobona.late":{"en":"In late antiquity civilians and a smaller garrison lived there. Its buildings were given up about 400; traces of settlement run into the second half of the 5th century."},"vindobona.civil":{"en":"The civil town lay along today's Rennweg. Its use after 300 is not attested in the sources read."},"vindobona.drawn":{"en":"The ruins are drawn schematically: broken walls, a few buildings roofed again."},"periods.title":{"en":"Sites by period"},"periods.intro":{"en":"{0} archaeological sites, each a pin in its period's colour. {1} of them are cemeteries."},"periods.roman.name":{"en":"Late Roman and Migration period, 4th–5th c."},"periods.roman":{"en":" · {0} sites: forts by the Danube, a villa, towns, princely graves"},"periods.lombard.name":{"en":"Lombard period, 6th c."},"periods.lombard":{"en":" · {0} cemeteries"},"periods.avar.name":{"en":"Avar period, 7th–8th c."},"periods.avar":{"en":" · {0} sites, most of them cemeteries"},"periods.note":{"en":"A paler pin: a site the sources read do not confirm for its period."},"graves.title":{"en":"Two cemeteries"},"graves.two":{"en":"{0} graves at Mödling, An der Goldenen Stiege, and {1} at Leobersdorf: each grave's outline, raised and enlarged above its cemetery."},"graves.dates":{"en":"Both are Avar-period cemeteries. The press release for Wang et al. 2025 dates them to the 8th century."},"graves.dna":{"en":"Their people's ancestry differed: Leobersdorf's DNA leads far to the east, to the steppes of Asia; Mödling's points mostly to its own region and neighbouring parts of Europe."},"end.title":{"en":"The land to explore"},"end.text":{"en":"Fly over the map, pick a view, and click a pin to read about its site."},"end.explore":{"en":"Switch the periods, the roads, the cemetery plans and the life on or off."},"end.go":{"en":"Explore"},"place.danube":{"en":"Danube"},"place.moedling":{"en":"Mödling"},"place.leobersdorf":{"en":"Leobersdorf"},"place.graves":{"en":" · {0} graves"},"tab.scenes":{"en":"Map"},"scene.land":{"en":"The land"},"scene.land.about":{"en":"The Danube's floodplain south to the edge of the Alps: today's relief, the reconstructed Danube, the Roman roads and the sites from late Roman times to the Avars."},"x.periods":{"en":"Periods"},"x.names":{"en":"Names"},"x.roads":{"en":"Roman roads"},"x.graves":{"en":"Cemetery plans"},"x.life":{"en":"Life"},"x.trees":{"en":"Trees"},"per.roman":{"en":"Late Roman"},"per.lombard":{"en":"Lombard"},"per.avar":{"en":"Avar"},"site.how.page":{"en":"Click a pin to read about its site."},"site.how.xr":{"en":"Point at a pin and press to read about its site."},"site.what":{"en":"What"},"site.where":{"en":"Where"},"site.date":{"en":"Dating"},"site.status":{"en":"Status"},"site.src":{"en":"Source"},"site.clear":{"en":"Close"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['land'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed
// changes are data: timeline.json in this folder; the words are text.json, read here by T('<key>', ...values)
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { land: { default: 1.2, start: 1.25, roads: 1.2, sites: 1.2, graves: 1.2 } };
// the periods' colours (the desktop page's)
const PER_COL = HISTOGENES_LAND.colours;
// the numbers the story quotes, counted once from the data (sets/data.js), never typed into the text
const FACTS = HISTOGENES_DATA.facts;

// Each chapter's text, a function of the language on show. A line carries a name, data-line="<chapter>.<name>": its line
// event in timeline.json says when it comes in. The headset's panel cannot scroll: parts that take turns in one place
// (turns), each fading out as the next comes.
function storyHTML() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const F = FACTS;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.map">${T('title.map', num(F.widthKm), num(F.heightKm), F.exag)}</p>`,
      `<p data-line="title.life">${T('title.life')}</p>
        <p class="credits" data-line="title.credits">${T('title.credits')}</p>`)}`,
    danube: `<h2 data-line="danube.title">${T('danube.title')}</h2>
      <p data-line="danube.channels">${T('danube.channels', num(F.channels), num(F.wMin), num(F.wMax))}</p>
      ${turns(`<p data-line="danube.braided">${T('danube.braided')}</p>`, `<p data-line="danube.gate">${T('danube.gate')}</p>`)}`,
    roads: `<h2 data-line="roads.title">${T('roads.title')}</h2>
      <p data-line="roads.lines">${T('roads.lines', num(F.roads))}</p>
      ${turns(`<p data-line="roads.dashed">${T('roads.dashed', num(F.conjectured), num(F.roadsExt))}</p>`, `<p class="amber" data-line="roads.carts">${T('roads.carts')}</p>`)}`,
    vindobona: `<h2 data-line="vindobona.title">${T('vindobona.title')}</h2>
      <p data-line="vindobona.fortress">${T('vindobona.fortress')}</p>
      ${turns(`<p data-line="vindobona.late">${T('vindobona.late')}</p>`, `<p data-line="vindobona.civil">${T('vindobona.civil')}</p>
        <p class="credits" data-line="vindobona.drawn">${T('vindobona.drawn')}</p>`)}`,
    periods: `<h2 data-line="periods.title">${T('periods.title')}</h2>
      <p data-line="periods.intro">${T('periods.intro', num(F.sites), num(F.cemeteries))}</p>
      <ul class="steps">${step('periods.roman', PER_COL.roman, T('periods.roman.name'), T('periods.roman', num(F.roman)))}
        ${step('periods.lombard', PER_COL.lombard, T('periods.lombard.name'), T('periods.lombard', num(F.lombard)))}
        ${step('periods.avar', PER_COL.avar, T('periods.avar.name'), T('periods.avar', num(F.avar)))}</ul>
      <p class="credits" data-line="periods.note">${T('periods.note')}</p>`,
    graves: `<h2 data-line="graves.title">${T('graves.title')}</h2>
      <p data-line="graves.two">${T('graves.two', num(F.moedling), num(F.leobersdorf))}</p>
      ${turns(`<p data-line="graves.dates">${T('graves.dates')}</p>`, `<p class="amber" data-line="graves.dna">${T('graves.dna')}</p>`)}`,
    end: `<h2 data-line="end.title">${T('end.title')}</h2>
      <p data-line="end.text">${T('end.text')}</p>
      <p data-line="end.explore" class="amber">${T('end.explore')}</p>
      <p data-line="end.go"><button class="btn primary" id="btnGoExplore" type="button">${T('end.go')}</button></p>`,
  };
}
// the story panel's sections, then everything timed (@story-end)
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the land with its View control, switches for what it shows (names, roads, life, trees, the cemetery
// plans), the periods as chips in their colours, and a site picked by a click on its pin (its card below). The rest is
// shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode")
const SCENES = [
  ['land', T('scene.land'), T('scene.land.about')],
];
const TABS = [['scenes', T('tab.scenes')]];
const XDEF = {
  names: { first: true, kind: 'bool', toggle: () => T('x.names'), param: 'land_towns' },
  roads: { first: true, kind: 'bool', toggle: () => T('x.roads'), param: 'land_roads' },
  graves: { first: true, kind: 'bool', toggle: () => T('x.graves'), param: 'land_graves' },
  life: { first: true, kind: 'bool', toggle: () => T('x.life'), param: 'land_life' },
  trees: { first: true, kind: 'bool', toggle: () => T('x.trees'), param: 'land_trees' },
  roman: { first: true, kind: 'bool', param: 'land_roman' },
  lombard: { first: true, kind: 'bool', param: 'land_lombard' },
  avar: { first: true, kind: 'bool', param: 'land_avar' },
  site: { first: -1, kind: 'int', ok: i => i >= -1 && i < HISTOGENES_LAND.sites.length, param: 'land_sel' },
};
const COLLAB_V = 1;
// the site picked jumps (no easing through the sites between)
const STEP = new Set(['land_sel']);
const PER_T = { roman: () => T('per.roman'), lombard: () => T('per.lombard'), avar: () => T('per.avar') };
const PANES = {
  scenes: () => [...sceneRows(),
    { head: T('x.periods'), chips: () => LAND_PERIODS.map(p => ({ id: 'per:' + p, label: PER_T[p](), on: !!X[p], col: HISTOGENES_LAND.colours[p], act: () => { xSet(p, !X[p], true); renderAll(); } })), gap: 4 },
    { field: 'names' }, { field: 'roads' }, { field: 'graves' }, { field: 'life' }, { field: 'trees' },
    { sub: { page: T('site.how.page'), xr: T('site.how.xr') }, when: () => X.site < 0 },
    { title: () => (siteOf() ? siteOf().name : ''), col: () => (siteOf() ? HISTOGENES_LAND.colours[siteOf().period] : undefined), when: () => !!siteOf() },
    { stats: siteCard, when: () => !!siteOf() },
    { chips: () => [{ id: 'siteclear', label: T('site.clear'), act: () => { xSet('site', -1, true); renderAll(); } }], when: () => !!siteOf() },
    ...langRows()],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt bindCanvas
//#use statsHtml

// the direction labels with the roads, and the pins always (each period by its chip)
function exploreMore(tg) { tg.land_dirs = X.roads ? 1 : 0; tg.land_sites = 1; }
const siteOf = () => (X.site >= 0 ? HISTOGENES_LAND.sites[X.site] : null);
// the site's card: what, where, when, how sure, from where
function siteCard() {
  const s = siteOf();
  if (!s) return [];
  return [[T('site.what'), s.what], [T('site.where'), s.where || s.place || ''], [T('site.date'), s.date], [T('site.status'), s.status], [T('site.src'), s.src]];
}
// what a ray (world coordinates) points at: the pin whose head is nearest the ray (within about 400 m), nearest the eye
function landApi() {
  const s = GL.sets.land;
  if (!s || !s.api) return null;
  if (landApi.s !== s) { landApi.s = s; landApi.a = s.api(); }
  return landApi.a;
}
const _sp = { kind: 'site', i: -1 }, _si = new THREE.Matrix4(), _so = new THREE.Vector3(), _sd = new THREE.Vector3(), _st = [0, 0, 0];
function pickWith(rc) {
  const L = landApi();
  if (!L || APP.mode !== 'explore') return null;
  _si.copy(GL.sets.land.group.matrixWorld).invert();
  _so.copy(rc.ray.origin).applyMatrix4(_si); _sd.copy(rc.ray.direction).transformDirection(_si);
  const tol = 0.4 * L.k;
  let best = -1, bt = Infinity;
  for (let i = 0; i < L.sites.length; i++) {
    if (L.pinShow[i] < 0.5) continue;
    L.pinTop(i, _st);
    const px = _st[0] - _so.x, py = _st[1] - _so.y, pz = _st[2] - _so.z, t = px * _sd.x + py * _sd.y + pz * _sd.z;
    if (t <= 0) continue;
    const d = Math.hypot(px - _sd.x * t, py - _sd.y * t, pz - _sd.z * t);
    if (d < tol && t < bt) { bt = t; best = i; }
  }
  if (best < 0) return null;
  _sp.i = best;
  return _sp;
}
const _pq = [0, 0, 0];
function pickPos(p) { const L = landApi(); return p && p.kind === 'site' && L ? L.pinTop(p.i, _pq) : null; }
function pickText(p) {
  if (!p || p.kind !== 'site') return ['', ''];
  const s = HISTOGENES_LAND.sites[p.i];
  return [s.name, ' · ' + s.what];
}
function choosePick(p) {
  if (!p || p.kind !== 'site') return;
  xSet('site', X.site === p.i ? -1 : p.i, true);
  if (typeof sfxAct === 'function') sfxAct('pick', 'land', null);
  renderAll();
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
