# Architecture

AK-01.1 is a static, dependency-free browser application.

- index.html — semantic page and initial Czech content.
- en/index.html — generated English entry point using the same HTML source.
- assets/styles.css — responsive visual system.
- assets/app.js — translations, dimension descriptions, entity explorer and exports.
- scripts/build-site.mjs — validates and assembles dist/.
- .github/workflows/pages.yml — source validation and distributable artifact pipeline.

The production Apps domain is hosted by the organization-level `dan-beranek-apps.github.io` repository. Its existing CNAME remains the single domain binding. DIO Intro is published directly at `/dio-intro/` by the central host; there is no intermediate landing page and no independent Pages deployment. The host pins this source repository to an immutable commit, rebuilds the static output and verifies that the committed `/dio-intro/` tree matches the build. The host also owns the origin-level sitemap and robots policy.

The assessment record uses schemaVersion, application, language, createdAt, assessmentType, entity, observation, dimensions, sources and interpretationBoundary. Dimension keys are entity, representation, interpretation, trust, relationship and reconstruction.

The app structures user-supplied information. It does not crawl the web, call an LLM, verify source claims, infer a complete identity, calculate a validated DIO score or automatically diagnose Reconstruction Failure Modes.

No assessment backend or remote persistence is used. Hosting infrastructure still receives ordinary HTTP request metadata. Exports are generated client-side.

AK-01.2 may add the Professional Layer while preserving the canonical concepts and stable data keys where suitable.
