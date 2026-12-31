# EngEdAI English Teaching Assistant PoC

A standalone React and TypeScript prototype for English teachers in Hong Kong,
covering both primary and secondary levels.

The interface is English-only, with no language selector or translation
dictionaries. Source wording is retained, with initial capitals added for
display; teacher-written content remains unchanged.

The English-only toolbox prioritises:

1. Lesson Plan
2. Material Generator
3. Quiz Generator
4. Worksheet Generator

The toolbox shows only available tools; in-development tools are hidden.
Year/Form remains available within the relevant tool settings.

The Lesson Plan entry opens the review-only input flow within EngEdAI.
Teachers can choose a key stage, illustrative theme and learning goals,
skills, text types, activities, curriculum emphases and duration. Skills,
goals, text types, activities and emphases are limited to two each.
Selections remain in memory across navigation and reset on reload. The flow
does not generate or save a lesson plan. Its examples are illustrative, with
links to the official reference documents.
For KS1–KS2, reading, writing and speaking choices are a limited set of
original examples inspired by Appendix 5 of the 2025 primary curriculum, not
official wording or a comprehensive list. KS3–KS4 choices are similarly
illustrative examples inspired by Appendix 5 of the 2017 curriculum guide.
Vocabulary and grammar goals are teacher-entered.

### Archived lesson workspace

The previous settings-only workspace remains in the source without a
user-facing link. It allowed teachers to explicitly include
reading, writing or speaking skills, browse LPF learning examples for each skill, or
create and edit custom goals. Search and source-dimension browsing retain
selections; Save selections applies goal-picker changes, while Cancel, Close and
Escape discard them. The picker distinguishes lesson skills from skills added
in the current session, and allows read-only browsing before adding a skill.
The pickers are fullscreen on mobile and do not dismiss on outside clicks.

Suggested modules can be searched by original module/unit names and browsed by
key stage, independently of lesson Year/Form. Units require an explicitly
selected parent module. Source and custom contexts coexist; teacher-written
topics and subtopics can be added, edited and removed. Removing a populated
context requires confirmation and clears its units/subtopics without inactive
restoration. Context changes do not change learning goals. Removing the last
goal retains its skill; removing a skill with goals also requires confirmation.
Review shows source wording, reference details and the context hierarchy.

The reviewed catalogue contains 24 representative ATM pointers and Appendix 11
metadata for 30 modules and 97 units. Source wording is read-only, not an
exhaustive goal catalogue or an attainment diagnosis. Teacher-written
goals/topics/subtopics remain separate and carry no official ATM provenance.
Source-derived support/challenge labels are shortened phrases; explanatory
help is not a source quotation. Prototype limitations and source-catalogue
scope are documented here rather than displayed as development notices in the
teacher-facing interface.
The optional participation fields now provide separate shared activity and
assessment types, source-grounded support/challenge choices, editable learner
group names, optional notes and confirmed clearing for populated
deselections/removals/mode switches. These remain teacher groupings, not
prescribed selectors or diagnosis.
Optional materials and practical context accept pasted text, selected PDF,
DOCX, PPTX, TXT, PNG, JPG and JPEG files, an unspecified-or-P1-P6/S1-S6
Year/Form and positive whole-minute duration. Unsupported file formats are
reported; files stay selected in app memory and show "Selected - not processed".
Original reference documents and local planning files are not bundled.

The right-hand guide explains the three numbered settings areas and supports
free navigation, rather than a locked wizard. On narrow screens it sits above
the settings. App navigation starts collapsed.
Equal-width skill cards emphasise Reading, Writing and Speaking while retaining
multiple selection. Cards stack on narrow screens. Skills and their learning
goals form one area; modules, themes and topics form a parallel area, so
teachers can start with either. Required fields use red asterisks with accessible
labels.
The prototype UI shares a type and spacing hierarchy: page, section and
subsection headings are distinct from labels, body and helper copy. Related
content uses 8-12px gaps; field groups and main sections use 24-32px separation
at the default text size. Prepared teaching-document layouts are unchanged.
Main settings and review cards group their heading and introduction in a
light-blue header, with a full-width divider matching the right-hand guide.
Guide links have full-width hover backgrounds and dividers, while their text
retains its inset. Keyboard focus outlines sit inside the card edges.
Sibling option rows use no added gap and a 32px minimum labelled click target;
related card and review lists use 8px gaps rather than section-sized spacing.
Supporting explanations and source citations are collapsed behind labelled
info icons across settings, pickers and review. Click, Enter or Space reveals
the full text without changing checkbox selections; hover is not required.
Activity and assessment cards show disclosure chevrons and selected-state
emphasis; selecting a type reveals its optional details. Learner-mode radio
rows keep 4px gaps between bordered choices.
Arrows independently show or hide optional details without changing selection
or saved values. Unselected types can be previewed; select the type to edit.
Skills, learner modes, support/challenge, activity/assessment types, presets and
source units use one bordered choice-card treatment, including the same type,
padding, corner radius and selected colours. Radios retain single-choice
behaviour; checkboxes retain multi-selection.
Main choice cards have a 60px minimum height and more internal padding.
Nested preset choices share the same 60px minimum height and internal padding.
Their checkbox and label are vertically centred within the card, including
when the label wraps.
Editable text areas use a solid surface background to stand out inside tinted
cards; disabled controls retain their existing treatment.
Source-unit browsing rows remain compact at 32px minimum height; taller cards
do not add extra spacing between sibling choices.
Teacher-facing copy uses "curriculum learning goals", "curriculum modules",
"curriculum units" and "curriculum-based suggestions"; citations are references.
Internal identifiers and verbatim curriculum wording remain unchanged.
Browse/add action pairs retain outline styling, share the available width
equally and have a 60px minimum height. They stack full-width on narrow screens.
The separate review shows all goals, context hierarchy, activities/assessment,
whole-class or group needs, materials and practical context. Section Edit
actions return to and focus the relevant settings without duplicating editors.
Optional omissions are stated explicitly.

Applied settings and selected files remain in app memory across navigation
and review, and reset on reload. No lesson generation, file processing, upload
or browser storage is connected.

The other tools' generation experience demonstrates an editable teaching scope, staged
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
node --experimental-strip-types --test src/lesson-settings/model.test.ts scripts/build-preview-repo.test.mjs
node --experimental-strip-types --test src/input-flow/input-flow-state.test.ts
```

This project remains separate from the shared EdCity design-system repository.
It uses the versioned design-system package for its font, color, radius tokens,
and button, form and dialog components; it does not modify or publish the design system.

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
