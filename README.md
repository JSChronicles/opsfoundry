# Ops Foundry

This repository contains the documentation site source for
[opsfoundry.dev](https://opsfoundry.dev).

Ops Foundry will become a centralized documentation hub for DevOps, cloud
automation, infrastructure tooling, reusable engineering patterns, and project
documentation.

The first project documented here will be Anvil. Future documentation may
include Foundry, Forge, guides, templates, and engineering notes.

This is currently a Phase 0 Zensical site with a simple landing page. Full
project documentation will be added later.

## Local preview

Install the documentation dependencies and run Zensical with `uv`:

```sh
uv sync --locked
uv run zensical serve
```

The local site will be available at <http://127.0.0.1:8000/>.

## GitHub Pages

This repository deploys with GitHub Actions. GitHub Pages should be configured
with **Source: GitHub Actions** and the custom domain `opsfoundry.dev`.

## Anvil performance dashboard

[Anvil benchmarks](https://opsfoundry.dev/anvil/benchmarks/) is part of the
Zensical site. The Pages job reads only public measurements from
`JSChronicles/anvil` on `main`. It validates them with
`scripts/benchmark_history.py` before building. The tracked `history.json`
is empty for offline previews. The build merges live AWS measurements from
Anvil with Python-only backfill files in `benchmarks/python/`. Workstation measurements live in
`docs/anvil/benchmarks/local-aws.json`. See the
[benchmark instructions](docs/anvil/benchmarks/running.md) to refresh the dashboard.

Anvil sends the `anvil_benchmarks_updated` repository dispatch after recording
a release. The downstream GitHub App needs Contents write access to this
repository for dispatch. To refresh without a new release, run **Deploy
GitHub Pages** on main. No AWS credentials are needed here.

To preview a sibling checkout's measurements without modifying the tracked
placeholder, run these commands from the Ops Foundry repository root.

```sh
uv run zensical build --strict
uv run python scripts/benchmark_history.py ../anvil/benchmarks/data site/anvil/benchmarks/history.json
uv run python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8000/anvil/benchmarks/>.

## License

This repository uses a license split by material type:

- Documentation and written content are licensed under Creative Commons
  Attribution 4.0 International
  ([LICENSE-DOCS](LICENSE-DOCS) or https://creativecommons.org/licenses/by/4.0/).
- Code, examples, workflows, configuration, and site assets are licensed under
  the Apache License 2.0
  ([LICENSE-CODE](LICENSE-CODE) or https://www.apache.org/licenses/LICENSE-2.0).

See [LICENSE](LICENSE) for the short license summary.
