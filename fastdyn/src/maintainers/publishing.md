# Publish and maintain the book

The FastDyn handbook is an mdBook published at [boardrunner2049.github.io/fastdyn/](https://boardrunner2049.github.io/fastdyn/) through GitHub Pages. Its source lives on the `main` branch of [boardrunner2049/boardrunner2049.github.io](https://github.com/boardrunner2049/boardrunner2049.github.io/tree/main/fastdyn/src). The same Pages deployment includes the project's landing page, blog, and shared assets.

## Repository layout

| Path | Purpose |
| --- | --- |
| `fastdyn/book.toml` | mdBook settings, source directory, renderer, and Mermaid preprocessor configuration |
| `fastdyn/src/index.md` | Handbook landing page |
| `fastdyn/src/SUMMARY.md` | Chapter order, nesting, and part headings |
| `fastdyn/src/<topic>/*.md` | Editable chapter sources |
| `scripts/install-book-tools.sh` | Install pinned book tools |
| `scripts/build-site.sh` | Build the handbook, assemble the complete site, and validate it |
| `scripts/check-site.py` | Check rendered local links, anchors, and navigation |
| `.github/workflows/pages.yml` | Build and deploy the complete site from `main` |

Edit Markdown under `fastdyn/src/`. Generated book output, `_site/`, downloaded tools, and generated Mermaid assets are build products and should not be committed.

## Build and validate

From the website repository root:

```bash
./scripts/install-book-tools.sh
./scripts/build-site.sh
python3 scripts/check-site.py
```

The pinned toolchain is mdBook 0.5.4 and mdbook-mermaid 0.17.1. The build stages the handbook under `_site/fastdyn/` together with the root website and blog. A documentation build checks documentation; it is not a FastDyn firmware integration test.

Preview the complete staged site with:

```bash
python3 -m http.server 8000 --directory _site
```

Inspect changed pages, navigation, tables, code blocks, cross-chapter links, and Mermaid diagrams in a browser when applicable.

## Publish through the existing Pages workflow

Commit reviewed source changes to `main`. The existing `.github/workflows/pages.yml` workflow builds and validates the complete site, uploads the Pages artifact, and deploys it. Do not create a second book-only Pages deployment.

A successful source commit, a successful documentation build, and a completed Pages deployment are separate outcomes. Report the checks actually observed.

## Updating source baselines

Historical chapters deliberately retain the source revision that established their evidence. The original core baseline is `f9666d7f518c373e89831d8e14a6371a27fe6436`; JIT/manual-inline material uses `5b8bf3d`; automatic MMIO, current vCPU hot paths, and secondary execution use `e44dca2`. The latest FastDyn main revision reviewed for repository-wide updates is now `3a09fe31e3ff9c64a6d7c2ab50b4c0019ee8c78b`, which includes Trebuchet and integrates FirmBOLT/scopt into main.

Do not replace historical pins in bulk merely because main advanced. Update a chapter's pin only after its APIs, configuration, examples, tests, and evidence have been reviewed at the newer revision. The detailed scopt and FirmBOLT chapters therefore retain their earlier evidence snapshots even though their implementations are now present in main.

Keep branch-preview evidence pinned to the revision inspected. During the 22 November 2026 review, `codex/inav-fmu-integration` and `px4-v1.17-firmware-slicing` still existed and were not merged into main, so their preview status remains unchanged.
