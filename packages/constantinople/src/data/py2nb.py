"""Makes elites_prep.ipynb from elites_prep.py: each '# %%' line starts a code cell, each '# %% [markdown]' line a
markdown cell (its lines' leading '# ' taken off). Run it after editing the .py, then execute the notebook:
    python py2nb.py && jupyter nbconvert --to notebook --execute --inplace elites_prep.ipynb
"""
import re
from pathlib import Path
import nbformat

here = Path(__file__).resolve().parent
text = (here / 'elites_prep.py').read_text(encoding='utf-8')
cells = []
for block in re.split(r'^(?=# %%)', text, flags=re.M):
    if not block.strip():
        continue
    head, _, body = block.partition('\n')
    if head.startswith('# %% [markdown]'):
        md = '\n'.join(re.sub(r'^# ?', '', l) for l in body.rstrip().split('\n'))
        cells.append(nbformat.v4.new_markdown_cell(md))
    else:
        cells.append(nbformat.v4.new_code_cell(body.strip('\n')))
nb = nbformat.v4.new_notebook(cells=cells, metadata={
    'kernelspec': {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'},
    'language_info': {'name': 'python'}})
nbformat.write(nb, str(here / 'elites_prep.ipynb'))
print(f'wrote elites_prep.ipynb: {len(cells)} cells')
