# Architecture

AK-01.1 is a static, dependency-free browser application.

- index.html — semantic page and initial Czech content.
- en/index.html — generated English entry point using the same HTML source.
- assets/styles.css — responsive visual system.
- assets/app.js — translations, dimension descriptions, entity explorer and exports.
- scripts/build-site.mjs — validates and assembles dist/.
- .github/workflows/pages.yml — GitHub Pages pipeline.

The assessment record uses schemaVersion, application, language, createdAt, assessmentType, entity, observation, dimensions, sources and interpretationBoundary. Dimension keys are entity, representation, interpretation, trust, relationship and reconstruction.

The app structures user-supplied information. It does not crawl the web, call an LLM, verify source claims, infer a complete identity, calculate a validated DIO score or automatically diagnose Reconstruction Failure Modes.

No assessment backend or remote persistence is used. Hosting infrastructure still receives ordinary HTTP request metadata. Exports are generated client-side.

AK-01.2 may add the Professional Layer while preserving the canonical concepts and stable data keys where suitable.
