# %% [markdown]
# # The Byzantine elite network: data preparation for the Constantinople story
#
# This notebook turns the ORA (DyNetML) file **`People and locations.xml`** (folder `Byzantine_elites`, kept outside the
# repository) into the two files the story's network set reads:
#
# | File | What it holds |
# | --- | --- |
# | `packages/constantinople/data/elites.json` | the people (names, Latin transliteration, years, rank, office, church or secular), the links `[a, b, relation]`, and four 3D layouts (coordinates × 1000, integers) |
# | `packages/constantinople/src/sets/elites_meta.js` | counts, relations, years, the layouts' names and the dimensions chosen below, for the story's code and tests |
#
# **Who is in it.** The file's agents with a recorded year (`Begin`), as in `Byz_elitenetwork_edgetype.ipynb`. The links
# are the six agent-to-agent networks; every pair is kept once per relation (the undirected relations are listed both
# ways in the file), and Allegiance keeps its direction (source → target). The Agent × Location network is left out.
#
# **The four layouts the story shows** (all computed here with fixed seeds, so every device shows the same picture):
#
# 1. `web`: a 3D force layout (Fruchterman–Reingold) of all links together.
# 2. `relation`: each person beside the corner of the relation most of their links belong to (six corners on an upright ring), arranged around it as in `web`.
# 3. `roles`: t-SNE of each person's link counts per relation (as in `Byz_elitenetwork_edgetype.ipynb`).
# 4. `springnd`: a force layout in **D dimensions**, mapped to 3D with **UMAP**. D is chosen below by a sweep.
#
# **Computed for comparison, not shown in the story:** `spectral`, the **k lowest non-trivial eigenvectors of the
# normalised Laplacian** (a k-dimensional spectral layout), mapped to 3D with **UMAP**, with k chosen by a sweep (section
# 8). It was in the story for a while and was taken out (December 2026); its sweep stays here as a reference. (A `time`
# layout, height = year, was dropped then too.)
#
# **How D and k are chosen.** For each candidate the 3D result is scored on four measures (section 5): local fidelity
# (graph neighbours among the nearest neighbours in 3D), global fidelity (rank correlation of 3D distances with path
# lengths in the network), separation of the network's communities (silhouette of Louvain communities in 3D), and
# trustworthiness of the UMAP projection. The candidate with the best average standardised score wins.
#
# **Running it.** With Python 3.9 or later and `numpy scipy scikit-learn umap-learn networkx matplotlib`:
#
# ```
# set ELITES_XML=C:\...\Byzantine_elites\People and locations.xml
# jupyter nbconvert --to notebook --execute --inplace packages/constantinople/src/data/elites_prep.ipynb
# node packages/constantinople/src/build.mjs && node tools/packages/scan.mjs
# ```
#
# (or open it in Jupyter or VS Code and run all cells). It takes a few minutes, most of it in the two sweeps. The
# notebook is made from `elites_prep.py` next to it (the same cells as plain Python, `# %%` marking each cell), which runs
# as a script too: `python elites_prep.py`.

# %% [markdown]
# ## 1. Setup
# The source file comes from the environment variable `ELITES_XML`; edit `SRC` below to point at it by hand instead.
# The repository is found by walking up from the working folder to the one holding `tools/engine/story.mjs`.

# %%
import os, re, json, time, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components, shortest_path
from scipy.stats import spearmanr
import networkx as nx
from sklearn.manifold import TSNE, trustworthiness
from sklearn.neighbors import NearestNeighbors
from sklearn.metrics import silhouette_score
import umap
import matplotlib
import matplotlib.pyplot as plt

SRC = os.environ.get('ELITES_XML', r'People and locations.xml')
ROOT = Path.cwd().resolve()
while not (ROOT / 'tools' / 'engine' / 'story.mjs').exists():
    if ROOT.parent == ROOT:
        raise SystemExit('run this inside the repository (its folder or below)')
    ROOT = ROOT.parent
PKG = ROOT / 'packages' / 'constantinople'
SEED = 11                       # every random choice below starts from this
T0 = time.time()
lap = lambda: f'{time.time() - T0:.0f} s'
print('source:', Path(SRC).name, '| package:', PKG.relative_to(ROOT))

# %% [markdown]
# ## 2. Reading the DyNetML file
# People: the `Agent` node class, kept when `Begin` holds a year. `End` defaults to `Begin`. Relations: the six
# agent-to-agent networks, in the order the story shows them.

# %%
RELS = [('kinship', 'Kinship'), ('marriage', 'Marriage'), ('allegiance', 'Allegiance'),
        ('diplomacy', 'Diplomacy'), ('friendship', 'Friendship and Support'), ('conflict', 'Conflict')]
NR = len(RELS)

def year(s):
    m = re.match(r'\s*(-?\d+(?:\.\d+)?)', s or '')
    return float(m.group(1)) if m else None

root = ET.parse(SRC).getroot()
people, by_id = [], {}
for nc in root.iter('nodeclass'):
    if nc.get('type') != 'Agent':
        continue
    for node in nc.iter('node'):
        P = {p.get('id'): p.get('value') for p in node.iter('property')}
        b = year(P.get('Begin'))
        if b is None:
            continue
        e = year(P.get('End'))
        if e is None or e < b:
            e = b
        by_id[node.get('id')] = len(people)
        people.append(dict(id=node.get('id'), begin=round(b), end=round(e), rank=P.get('Rank') or '',
                           fn=P.get('Function') or '', eccl=P.get('Secular/Ecclesiastical') or ''))
N = len(people)

edges, rel_count = [], [0] * NR
for net in root.iter('network'):
    if net.get('sourceType') != 'Agent' or net.get('targetType') != 'Agent':
        continue
    names = [r[1] for r in RELS]
    if net.get('id') not in names:
        print('a relation not known here, left out:', net.get('id'))
        continue
    r = names.index(net.get('id'))
    directed, seen = net.get('isDirected') == 'true', set()
    for l in net.iter('link'):
        a, b = by_id.get(l.get('source')), by_id.get(l.get('target'))
        if a is None or b is None or a == b:
            continue
        key = (a, b) if directed else (min(a, b), max(a, b))
        if key in seen:
            continue
        seen.add(key); edges.append((a, b, r)); rel_count[r] += 1
E = np.array(edges, dtype=np.int64)
years = np.array([p['begin'] for p in people])
print(f'{N} people with a year ({years.min()} to {years.max()}), {len(E)} links:',
      ', '.join(f'{RELS[i][0]} {rel_count[i]}' for i in range(NR)))

# %% [markdown]
# ### Names in Latin letters
# The Greek names are transliterated letter by letter (rough breathing → *h*, γγ/γκ → *ng/nk*, ου/αυ/ευ → *ou/au/eu*).

# %%
GR = dict(α='a', β='b', γ='g', δ='d', ε='e', ζ='z', η='e', θ='th', ι='i', κ='k', λ='l', μ='m', ν='n', ξ='x', ο='o',
          π='p', ρ='r', σ='s', ς='s', τ='t', υ='y', φ='ph', χ='ch', ψ='ps', ω='o')

def latin(s):
    d = unicodedata.normalize('NFD', s)
    out, word_start, prev = '', True, ''
    for i, c in enumerate(d):
        if unicodedata.combining(c):
            continue
        lo = c.lower()
        rough = False
        j = i + 1
        while j < len(d) and unicodedata.combining(d[j]):
            rough = rough or d[j] == '\u0314'
            j += 1
        if lo in GR:
            L = GR[lo]
            nxt = d[j].lower() if j < len(d) else ''
            if lo == 'γ' and nxt in 'γκξχ' and nxt:
                L = 'n'
            if lo == 'υ' and prev in 'αεηο' and prev and not word_start:
                L = 'u'
            if word_start and rough:
                L = 'h' + L
            out += L[0].upper() + L[1:] if c != lo else L
            word_start, prev = False, lo
        else:
            out += c
            word_start, prev = not c.isalpha(), ''
    return unicodedata.normalize('NFC', out)

for p in people[:3] + [p for p in people if 'Μανουήλ' in p['id']][:2]:
    print(p['id'], '→', latin(p['id']))

# %% [markdown]
# ## 3. The network
# The layouts use one weighted, undirected graph: a pair of people linked by several relations gets a weight equal
# to the number of relations. Components: the largest takes almost everyone; a few small groups and a handful of people
# without any link remain.

# %%
pair_w = {}
for a, b, r in edges:
    k = (min(a, b), max(a, b))
    pair_w[k] = pair_w.get(k, 0) + 1
PA = np.array([k[0] for k in pair_w]); PB = np.array([k[1] for k in pair_w]); PW = np.array(list(pair_w.values()), float)
A = sp.coo_matrix((np.r_[PW, PW], (np.r_[PA, PB], np.r_[PB, PA])), shape=(N, N)).tocsr()
deg = np.zeros(N); rel_deg = np.zeros((N, NR))
for a, b, r in edges:
    deg[a] += 1; deg[b] += 1; rel_deg[a, r] += 1; rel_deg[b, r] += 1
ncomp, comp = connected_components(A, directed=False)
sizes = np.bincount(comp)
big = comp == sizes.argmax()
G = nx.Graph(); G.add_nodes_from(range(N)); G.add_weighted_edges_from(zip(PA, PB, PW))
hub = int(deg.argmax())
print(f'{len(PA)} linked pairs, {ncomp} components (largest {sizes.max()}), {int((deg == 0).sum())} people alone;',
      f'most links: {latin(people[hub]["id"])} ({int(deg[hub])})')

# %% [markdown]
# ## 4. Layout tools
# * `normalise`: centre on the mean, scale so 98 in 100 people lie within radius 1, then softly cap the few far-off
#   ones (small components, outliers) at about 1.45, so the network stays a compact object in the headset.
# * `spring`: Fruchterman–Reingold in any number of dimensions. Every pair repels (k²/d), every linked pair attracts
#   (d²/k × √weight), a weak pull to the centre keeps loose people near (four times as strong for people with no link).
#   The repulsion is computed for all pairs at once from the Gram matrix (exact, no approximation).
# * `to3d`: UMAP from the high-dimensional layout to 3D (15 neighbours, `min_dist` 0.1, fixed seed).

# %%
def normalise(P, cap=1.25, soft=0.2):
    P = P - P.mean(0)
    r = np.linalg.norm(P, axis=1)
    P = P / (np.quantile(r, 0.98) or 1)
    r = np.linalg.norm(P, axis=1)
    far = r > cap
    P[far] *= ((cap + soft * np.tanh((r[far] - cap) / soft)) / r[far])[:, None]
    return P

def spring(D, iters=300, seed=SEED, free=None, init=None, grav=0.05):
    rng = np.random.default_rng(seed)
    P = rng.uniform(-1, 1, (N, D)) if init is None else init.copy()
    mask = np.ones(D) if free is None else np.asarray(free, float)
    k = (2.0 ** D / N) ** (1 / D) * 0.9
    sw = np.sqrt(PW)
    g = np.where(deg > 0, 1.0, 4.0) * grav
    for it in range(iters):
        temp = 0.12 * (1 - it / iters) + 0.002
        sq = (P * P).sum(1)
        d2 = np.maximum(sq[:, None] + sq[None, :] - 2 * P @ P.T, 1e-6)
        np.fill_diagonal(d2, np.inf)
        W = k * k / d2                                           # repulsion: Σ_j (p_i - p_j) k²/d²
        disp = P * W.sum(1)[:, None] - W @ P
        dv = P[PA] - P[PB]
        f = (np.linalg.norm(dv, axis=1) / k * sw)[:, None] * dv  # attraction along each link
        np.add.at(disp, PA, -f); np.add.at(disp, PB, f)
        disp -= P * g[:, None]
        disp *= mask
        L = np.linalg.norm(disp, axis=1) + 1e-12
        P += disp * (np.minimum(L, temp) / L)[:, None]
    return P

def to3d(X, seed=42, n_neighbors=15, min_dist=0.1, metric='euclidean'):
    return umap.UMAP(n_components=3, n_neighbors=n_neighbors, min_dist=min_dist, metric=metric,
                     random_state=seed).fit_transform(X)

# %% [markdown]
# ## 5. How good is a 3D layout? Four measures
# 1. **Local fidelity** (`recall@10`): for each linked person, the share of their network neighbours among their 10
#    nearest people in 3D (out of at most 10). High: neighbours sit together.
# 2. **Global fidelity** (`geodesic ρ`): Spearman rank correlation between the 3D distance and the number of steps
#    between two people in the network (all pairs from 300 sources in the largest component). High: far in the network,
#    far in space.
# 3. **Community separation** (`silhouette`): the network's communities (Louvain, weighted, fixed seed; those with at
#    least 15 people) and how well they separate in 3D. High: the groups the network has are visible as groups.
# 4. **Trustworthiness** of the projection from the high-dimensional layout to 3D (10 neighbours). High: what is close
#    in 3D was close before (UMAP invented no neighbourhoods). For a layout made in 3D directly, this is 1.
#
# The overall `score` of a candidate in a sweep is the mean of the four measures, each standardised across the sweep
# (z-scores), so no single measure dominates by its scale.

# %%
comms = nx.community.louvain_communities(G, weight='weight', seed=SEED)
comm = np.full(N, -1)
for c, members in enumerate(sorted(comms, key=len, reverse=True)):
    if len(members) >= 15:
        comm[list(members)] = c
print(f'{len(comms)} Louvain communities, {int((comm >= 0).sum())} people in the {comm.max() + 1} with ≥ 15 members;',
      f'modularity {nx.community.modularity(G, comms, weight="weight"):.3f}')

rng = np.random.default_rng(SEED)
src_nodes = rng.choice(np.flatnonzero(big), 300, replace=False)
hops = shortest_path(A, unweighted=True, directed=False, indices=src_nodes)[:, big]
nbrs = [A.indices[A.indptr[i]:A.indptr[i + 1]] for i in range(N)]
linked = np.flatnonzero(deg > 0)

def measures(Y, X=None):
    _, knn = NearestNeighbors(n_neighbors=11).fit(Y).kneighbors(Y)
    rec = np.mean([len(set(knn[i, 1:]) & set(nbrs[i])) / min(10, len(nbrs[i])) for i in linked])
    dist = np.linalg.norm(Y[src_nodes][:, None, :] - Y[big][None, :, :], axis=2)
    ok = np.isfinite(hops) & (hops > 0)
    rho = spearmanr(hops[ok], dist[ok]).correlation
    sel = comm >= 0
    sil = silhouette_score(Y[sel], comm[sel], sample_size=2000, random_state=SEED)
    tw = trustworthiness(X, Y, n_neighbors=10) if X is not None and X.shape[1] > 3 else 1.0
    return dict(recall=rec, rho=rho, silhouette=sil, trust=tw)

def ranked(rows, keys):
    cols = ['recall', 'rho', 'silhouette', 'trust']
    M = np.array([[r[c] for c in cols] for r in rows])
    Z = (M - M.mean(0)) / np.where(M.std(0) > 0, M.std(0), 1)
    for r, z in zip(rows, Z.mean(1)):
        r['score'] = z
    print(' '.join(f'{k:>6}' for k in keys) + ' ' + ' '.join(f'{c:>10}' for c in cols) + '      score')
    for r in rows:
        print(' '.join(f'{r[k]:>6}' for k in keys) + ' ' + ' '.join(f'{r[c]:>10.3f}' for c in cols) + f' {r["score"]:>10.2f}')
    best = max(rows, key=lambda r: r['score'])
    return tuple(best[k] for k in keys)

def sweep_plot(rows, key, title, group=None):
    fig, ax = plt.subplots(1, 5, figsize=(17, 3))
    groups = sorted({r[group] for r in rows}, reverse=True) if group else [None]
    for gi, gv in enumerate(groups):
        sub = [r for r in rows if group is None or r[group] == gv]
        for a, c in zip(ax, ['recall', 'rho', 'silhouette', 'trust', 'score']):
            a.plot([r[key] for r in sub], [r[c] for r in sub], 'o-', color=['#4a7fb0', '#7ab8a6', '#e3a77c'][gi % 3],
                   label=f'{group} {gv}' if group else None)
            a.set_title(c); a.set_xlabel(key); a.grid(alpha=.3)
    if group:
        ax[-1].legend(fontsize=8)
    fig.suptitle(title); fig.tight_layout(); plt.show()

# %% [markdown]
# ## 6. The three layouts made directly in 3D
# ### `web`: one force layout of all links

# %%
LAY = {}
LAY['web'] = normalise(spring(3, seed=SEED))
print('web', lap())

# %%
Y0, Y1 = int(years.min()), int(years.max())

# %% [markdown]
# ### `relation`: by main relation
# A person's main relation is the one most of their links belong to. The six corners sit on an upright ring (radius
# 0.72) facing the story's views; around its corner each person is placed as `web` places them, at 0.3 of the size.
# (One set of forces with a pull to the corners was tried first: the network is too interwoven, it stays one ball.)

# %%
main = np.where(deg > 0, rel_deg.argmax(1), -1)
ang = np.arange(NR) / NR * 2 * np.pi + np.pi / 2
corner = np.c_[np.cos(ang) * 0.72, np.sin(ang) * 0.72, np.zeros(NR)]
LAY['relation'] = np.where(main[:, None] >= 0, corner[np.maximum(main, 0)], 0) + LAY['web'] * 0.3
print('people by main relation:', {RELS[r][0]: int((main == r).sum()) for r in range(NR)})

# %% [markdown]
# ### `roles`: t-SNE of the relation profile
# Features: log(1 + links) for each relation, plus log(1 + all links), each standardised; a tiny seeded jitter tells
# identical profiles apart. t-SNE (perplexity 30) into 3D.

# %%
F = np.c_[np.log1p(rel_deg), np.log1p(deg)]
F = (F - F.mean(0)) / np.where(F.std(0) > 0, F.std(0), 1)
F += np.random.default_rng(5).uniform(-5e-4, 5e-4, F.shape)
LAY['roles'] = normalise(TSNE(n_components=3, perplexity=30, init='pca', random_state=SEED).fit_transform(F))
print('roles', lap())

# %% [markdown]
# ## 7. `springnd`: force layout in D dimensions → UMAP
# In more dimensions a force layout has room to keep apart what 3D must squeeze together. UMAP then keeps each person's
# neighbourhood while bringing it down to 3D. The sweep tries several D (the same forces and seed each time) and scores
# the 3D result; `D = 3` is the plain 3D layout passed through UMAP, for comparison.

# %%
SPRING_DIMS = [3, 5, 8, 10, 15, 20]
spring_rows, spring_X = [], {}
for D in SPRING_DIMS:
    X = spring(D, seed=SEED)
    Y = to3d(X)
    spring_X[D] = (X, Y)
    spring_rows.append(dict(D=D, **measures(Y, X)))
    print(f'  D = {D:>2} done ({lap()})')
BEST_D, = ranked(spring_rows, ['D'])
sweep_plot(spring_rows, 'D', 'force layout in D dimensions → UMAP 3D')
print('chosen: D =', BEST_D)
LAY['springnd'] = normalise(spring_X[BEST_D][1])

# %% [markdown]
# ## 8. `spectral`: k eigenvectors of the normalised Laplacian → UMAP
# The normalised Laplacian is L = I − D^(−1/2) A D^(−1/2). Its eigenvectors with the smallest eigenvalues vary slowly
# over the network, so they place linked people close (a spectral layout). Two details:
#
# * **Regularisation.** The network has 19 components and isolated people; each component adds a zero eigenvalue, and
#   its eigenvector only says "in this small group or not". As in regularised spectral clustering, a weak link of total
#   strength τ is spread over all pairs (A + τ/N · 11ᵀ), which leaves one trivial eigenvector (dropped). τ is a share of
#   the mean degree, and it matters: a trial made while writing this notebook found that τ = the mean degree, the
#   usual textbook choice, smooths too much here (3D recall about 0.16 against 0.5 with τ = 0.05 × mean
#   degree). So τ is swept together with k.
# * **Scaling.** The eigenvectors are divided by √degree (the random-walk form, as Laplacian eigenmaps use) and each
#   column standardised, so all k dimensions count alike for UMAP. (Weighting by 1/√eigenvalue or leaving them raw
#   made little difference in the trial.)
#
# The sweep tries several k for each τ; `k = 3` is the classic 3D spectral layout, through UMAP.

# %%
A_dense = A.toarray()
EIG = {}
for tf in [0.2, 0.05, 0.01]:
    Ad = A_dense + deg.mean() * tf / N
    dd = Ad.sum(1)
    lam, U = np.linalg.eigh(Ad / np.sqrt(dd)[:, None] / np.sqrt(dd)[None, :])   # ascending: largest of M = smallest of L
    EIG[tf] = (U[:, ::-1], 1 - lam[::-1], dd)
    print(f'τ = {tf} × mean degree: lowest eigenvalues of L', np.round(EIG[tf][1][:6], 4), f'({lap()})')

def spectral_X(tf, k):
    U, _, dd = EIG[tf]
    X = U[:, 1:k + 1] / np.sqrt(dd)[:, None]
    return (X - X.mean(0)) / X.std(0)

SPEC_KS = [3, 5, 10, 15, 20, 30]
spec_rows, spec_XY = [], {}
for tf in EIG:
    for kk in SPEC_KS:
        X = spectral_X(tf, kk)
        Y = to3d(X)
        spec_XY[tf, kk] = Y
        spec_rows.append(dict(tau=tf, k=kk, **measures(Y, X)))
    print(f'  τ = {tf} done ({lap()})')
BEST_TAU, BEST_K = ranked(spec_rows, ['tau', 'k'])
sweep_plot(spec_rows, 'k', 'k lowest Laplacian eigenvectors → UMAP 3D (one line per τ, × mean degree)', group='tau')
print(f'chosen: k = {BEST_K}, τ = {BEST_TAU} × mean degree')
LAY['spectral'] = normalise(spec_XY[BEST_TAU, BEST_K])

# %% [markdown]
# ## 9. The layouts compared
# The same four measures for the layouts the story shows, and for `spectral` beside them (trustworthiness only for the
# UMAP ones). `relation` and `roles` are built for a reading (relations, roles), not for neighbourhoods, so they are
# expected to score lower.

# %%
final = []
for key, P in LAY.items():
    X = spring_X[BEST_D][0] if key == 'springnd' else spectral_X(BEST_TAU, BEST_K) if key == 'spectral' else None
    final.append(dict(layout=key, **measures(P, X)))
print(f'{"layout":>9} ' + ' '.join(f'{c:>10}' for c in ['recall', 'rho', 'silhouette', 'trust']))
for r in final:
    print(f'{r["layout"]:>9} ' + ' '.join(f'{r[c]:>10.3f}' for c in ['recall', 'rho', 'silhouette', 'trust']))

# %% [markdown]
# ### A look at each layout
# Two views of each (front: x–y, as the story first shows it; top: x–z). Colour: the year a person is first recorded,
# in the story's palette; grey lines: a sample of the links.

# %%
RAMP = ['#5a74a8', '#5a8fb8', '#5fa6b3', '#74b8a5', '#9cc89a', '#c6d197', '#e3c78f', '#e0a37f']   # = ELITES_RAMP
cmap = matplotlib.colors.LinearSegmentedColormap.from_list('story', RAMP)
yq = (np.argsort(np.argsort(years, kind='stable'), kind='stable')) / (N - 1)
samp = np.random.default_rng(SEED).choice(len(PA), min(1500, len(PA)), replace=False)
fig, axes = plt.subplots(2, len(LAY), figsize=(4 * len(LAY), 8), facecolor='#0b1424')
for j, (key, P) in enumerate(LAY.items()):
    for i, (a, b) in enumerate([(0, 1), (0, 2)]):
        ax = axes[i, j]; ax.set_facecolor('#0b1424')
        for e in samp:
            ax.plot(P[[PA[e], PB[e]], a], P[[PA[e], PB[e]], b], color='#8899aa', lw=0.2, alpha=0.25)
        ax.scatter(P[:, a], P[:, b], s=2 + 2 * np.log1p(deg), c=yq, cmap=cmap, lw=0)
        ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
        ax.set_title(f'{key} ({"front" if i == 0 else "top"})', color='w')
plt.tight_layout(); plt.show()

# %% [markdown]
# ## 10. Writing the story's files

# %%
cut = lambda s, n: s if len(s) <= n else s[:n - 1] + '…'
ORDER = ['web', 'relation', 'roles', 'springnd']   # (spectral: compared above, not shown)
out = dict(
    v=2,
    rels=[r[1] for r in RELS],
    people=dict(
        name=[p['id'] for p in people], latin=[latin(p['id']) for p in people],
        begin=[p['begin'] for p in people], end=[p['end'] for p in people],
        rank=[cut(p['rank'], 90) for p in people], fn=[cut(p['fn'], 140) for p in people],
        eccl=[1 if p['eccl'] == 'Eccl' else 0 if p['eccl'] == 'Sec' else -1 for p in people]),
    edges=[int(v) for v in E.ravel()],
    layouts=[dict(key=k, pos=[int(v) for v in np.rint(LAY[k] * 1000).ravel()]) for k in ORDER],
)
(PKG / 'data').mkdir(exist_ok=True)
fjson = PKG / 'data' / 'elites.json'
fjson.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
meta = dict(
    people=N, links=len(E), rels=[dict(key=k, name=n, links=rel_count[i]) for i, (k, n) in enumerate(RELS)],
    years=[Y0, Y1], layouts=ORDER, dims=dict(springnd=int(BEST_D)),
    largest=int(sizes.max()), alone=int((deg == 0).sum()),
    hub=dict(name=latin(people[hub]['id']), links=int(deg[hub])), bytes=fjson.stat().st_size)
(PKG / 'src' / 'sets' / 'elites_meta.js').write_text(
    '// Made by src/data/elites_prep.ipynb (elites_prep.py) from the Byzantine elite network (People and locations.xml):\n'
    '// never edited by hand (run the notebook again). The people and links counted (each relation\'s links), the years\n'
    '// they are recorded, the layouts in data/elites.json\'s order, the dimensions the sweep chose for the UMAP layout,\n'
    '// the largest connected part, the people with no link, the person with the most links, and the size of\n'
    '// data/elites.json.\n'
    f'const ELITES_META = {json.dumps(meta, ensure_ascii=False, separators=(",", ":"))};\n'
    "if (typeof module !== 'undefined') module.exports = ELITES_META;\n", encoding='utf-8')
print(f'wrote {fjson.relative_to(ROOT)} ({meta["bytes"] / 1e6:.2f} MB) and src/sets/elites_meta.js;',
      f'springnd D = {BEST_D} ({lap()})')
