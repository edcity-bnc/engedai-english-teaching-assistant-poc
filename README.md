# EDB English AI Assistant PoC

A standalone React and TypeScript prototype for English teachers in Hong Kong,
covering both primary and secondary levels.

The agreed priority tools are:

1. Lesson Plan
2. Material Generator
3. Quiz Generator
4. Worksheet Generator

The PoC will explore grounding generated content in EDB English materials, with
attention to curriculum alignment, accuracy, and official language use. Product
workflow and interface details will be defined after the interview.

## Development

```sh
npm install
npm run dev
npm run lint
npm run build
```

This project remains separate from the shared EdCity design-system repository.
It uses the local sibling package for its font, color, radius tokens, and button
components; it does not modify or publish the design system.
