# DIO Intro

**You optimize what you publish. But what identity does the digital world reconstruct?**

DIO Intro is a Czech-first, English-parallel browser application introducing Digital Identity Optimization through an interactive entity exploration experience.

## Target public URL
https://apps.danielberanek.cz/dio-intro/ (served directly by the central Apps-domain Pages host; no intermediate landing page).

## AK-01 phases
- **AK-01.1 — Web Application:** introductory experience, Semantic Connectome, entity exploration, local evidence overview, Czech and English content.
- **AK-01.2 — Professional Layer:** a later extension with a comprehensive SKILL.md, Python implementation and professional/agent scripts. AK-01.2 does not block AK-01.1.

## Build and hosting

This repository is the application source and build pipeline. It does not own a separate GitHub Pages site. The production domain `apps.danielberanek.cz` is served from `dan-beranek-apps/dan-beranek-apps.github.io`; the application is published directly at `/dio-intro/`. The CNAME remains on the central host; this application contributes a path within that host.

The deployment is source-pinned and reproducible: the central host records the exact DIO Intro source commit, rebuilds the static site and verifies it against the published path before Pages deployment. The central host owns the origin-level sitemap and robots policy.

## Run locally
Requires Node.js 20 or later. No third-party packages are needed.

    node scripts/build-site.mjs
    node scripts/smoke-test.mjs

Preview the built site with a local static server (ES modules are not reliably loaded from a `file://` URL):

    python -m http.server 8000 --directory dist

Then open http://localhost:8000/ (Czech) or http://localhost:8000/en/ (English). The command serves only the generated static files; the application itself does not require Python.

## Canonical identity

The application identity is governed by the pinned DIO/ODI Entity Registry snapshot in `metadata/entity-registry.snapshot.json`. Its immutable release is recorded in `metadata/entity-registry.lock.json`; CI verifies the snapshot byte-for-byte and checks the published JSON-LD graph.

## Canonical references
- [DIO/ODI Manifest](https://danielberanek.cz/manifest-dio/)
- [DIO/ODI Reference Vocabulary](https://vocab.danielberanek.cz/dio-odi/)
- [Semantic Connectome](https://vocab.danielberanek.cz/dio-odi/)
- [DIO Methodology](https://method.danielberanek.cz/)
- [DIO vs. SEO, GEO and AIO — ORKG](https://orkg.org/comparisons/R2005150)
- [DIO/ODI MCP](https://mcp.danielberanek.cz/mcp)

## Privacy boundary
Assessment data is processed in the browser and exported locally. No assessment backend or LLM API is used in AK-01.1. Hosting infrastructure still receives normal HTTP request metadata.

## Author
Daniel Beránek — Independent Researcher, Brno, Czech Republic  
https://danielberanek.cz/

## Licensing
Code and documentation licensing is pending per-artifact review. See docs/LICENSING-DECISION.md. No third-party or canonical DIO/ODI materials are relicensed by this repository.
