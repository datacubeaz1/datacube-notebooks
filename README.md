# DataCube notebooks

Starter notebooks and datasets for the DataCube courses and bootcamps. The
platform opens them inside the lesson page (JupyterLite, Python in the
browser) and offers "Open in Colab" as a backup.

## Layout

```
content/
  <lesson>.ipynb        one notebook per task or project, at this level
  datasets/*.csv        datasets, read as  pd.read_csv("datasets/<file>.csv")
```

- Keep notebooks flat in `content/` so `datasets/...` works the same on the
  site and in Colab. A lesson in the admin panel only stores the notebook's
  file name, e.g. `modul11-tarif.ipynb`.
- The first code cell of every notebook picks the data location
  (`sys.platform == "emscripten"` on the site, GitHub raw URL in Colab) —
  copy it from `modul11-tarif.ipynb`.
- This repository is public: never commit solutions or answer keys.
- Files on GitHub are limited to 100 MB; keep datasets small.

## Build locally

```bash
pip install -r requirements.txt
jupyter lite build --contents content --output-dir dist
python -m http.server --directory dist 8100   # http://localhost:8100/lab/
```

## The platform bridge

`bridge/` is a small JupyterLab extension that lets the lesson page on
datacube.az autosave, restore and submit the open notebook (`postMessage`,
accepted only from the platform's own origin). To include it in a local build:

```bash
cd bridge && npm ci && npm test && npm run build
cp -r labextension "$(python -c 'import sys; print(sys.prefix)')/share/jupyter/labextensions/datacube-bridge"
```

## Publishing

Every push to `main` builds the lab and publishes it to the `datacube-lab`
Cloudflare Pages project (`.github/workflows/build.yml`). It needs two
repository secrets:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Token with only Account > Cloudflare Pages > Edit |
| `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account ID |

Cloudflare Pages accepts files up to 25 MB, so split larger datasets.
The platform's `NEXT_PUBLIC_LAB_URL` points at the Pages (or custom-domain)
address.
