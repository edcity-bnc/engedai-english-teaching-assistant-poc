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
content. Source references remain illustrative until official source materials
are supplied.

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
