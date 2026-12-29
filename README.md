# EngEdAI English Teaching Assistant PoC

A standalone React and TypeScript prototype for English teachers in Hong Kong,
covering both primary and secondary levels.

The English-only toolbox prioritises:

1. Lesson Plan
2. Material Generator
3. Quiz Generator
4. Worksheet Generator

The generation experience demonstrates an editable teaching scope, staged
source-review progress, generic model choices, and chat-style follow-up requests.
These interactions are simulated: the prototype uses prepared sample outputs,
does not call an AI model, and does not search official English curriculum
sources. Model choices and follow-up requests do not change the prepared
content. The alignment review alongside the artefact illustrates how a prepared S2 example relates to
page 43 of the EDB junior secondary supplement, linked for teacher review. The
prototype does not search sources or verify alignment, and the example does not
reflect selected scope, edits or follow-up requests. Review notes are not
included in downloaded artefacts. Opening the review expands the artefact to
cover the app; the full-screen control can also expand or restore it manually.

## Development

The shared EdCity design system is installed from the private GitHub Packages
registry. For local installs, authenticate with a GitHub personal access token
(classic) with `read:packages` access:

```sh
npm login --scope=@edcity-bnc --auth-type=legacy --registry=https://npm.pkg.github.com
```

Enter your GitHub username, the token as the password, and your email when
prompted. npm stores credentials in your user-level config, not this repository;
never commit the token. For GitHub Actions, use `GITHUB_TOKEN` with
`packages: read` and grant this repository access in the design-system package
settings.

```sh
npm ci
npm run dev
npm run lint
npm run build
```

This project remains separate from the shared EdCity design-system repository.
It uses the versioned design-system package for its font, color, radius tokens,
and button components; it does not modify or publish the design system.

## Public GitHub Pages preview

The generated site is published separately from the source:

- Site: https://edcity-bnc.github.io/engedai-preview/
- Public build repository: https://github.com/edcity-bnc/engedai-preview

To export the current app into a clean sibling `engedai-preview` Git checkout:

```sh
npm run lint
npm run build:preview:repo
```

The export type-checks the app and builds with relative asset paths for GitHub
Pages. It preserves the destination's Git metadata and refuses to build into
the source repository or a destination with uncommitted changes. An alternative
checkout can be supplied with `npm run build:preview:repo -- /absolute/path`.

Review, commit and push the generated files in the preview repository to deploy.
GitHub Pages serves its `main` branch from `/ (root)`; no package-registry
credentials or build step are needed in the public repository. Only the built
site is published, but its bundled JavaScript and assets are publicly readable.
Never include secrets or confidential content in the app.
