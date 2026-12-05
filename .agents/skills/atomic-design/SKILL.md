---
name: atomic-design
description: Guide for creating, componentizing, and refactoring UI components following Atomic Design. Use this skill whenever the user is actively building a new component, breaking down a UI into components, or refactoring an existing component. Trigger when the user shares a design/screenshot/code to componentize, when they are writing a new component from scratch, when they are splitting a large component into smaller ones, or when they are refactoring a component's structure or responsibilities. Do NOT trigger for general questions about Atomic Design theory, only when there is a concrete component being created, split, or refactored.
---

# Atomic Design, Componentization Guide

This skill teaches how to classify and build decoupled components following Atomic Design. The scope is deliberate: classify correctly, build correctly. Business logic, routing, and state management live elsewhere in the app architecture.

## Mandatory vs Optional Levels

| Level    | Status        | Notes                                                 |
| -------- | ------------- | ----------------------------------------------------- |
| Atom     | **Mandatory** | Always applies in every project                       |
| Molecule | **Mandatory** | Always applies in every project                       |
| Organism | **Mandatory** | Always applies in every project                       |
| Template | Optional      | Skip if the framework provides layout conventions     |
| Page     | Optional      | Skip if the framework owns routing and page structure |

The mandatory core is always Atom, Molecule, Organism. Templates and Pages are useful in framework-agnostic projects or when the app has no built-in layout or routing conventions. When the framework already handles those concerns, do not create parallel folders.

## The Five Levels

### Atom

The smallest indivisible unit. Renders one thing. No business logic. No API calls. No knowledge of the app it lives in.

Characteristics:

- Cannot be broken down further without losing meaning.
- Purely presentational, controlled by props.
- Has its own visual states: disabled, hover, error, sizes, variants.
- Unaware of context, feature, or domain.

Examples: Button, Input, Label, Icon, Badge, Avatar, Spinner, Checkbox, Tag, Divider, Heading, Text, Tooltip.

Rule: if you can drop it into another project and it still makes sense, it is an Atom.

### Molecule

A functional composition of atoms, and sometimes HTML elements. Does one thing well, but that thing requires coordination between atoms.

Characteristics:

- Composed of two or more atoms working as a unit.
- May hold internal UI state, such as open or focused, but not app state.
- Passes data down and events up through props.
- No API calls.
- No access to global stores or app-level context.
- Single responsibility.

Examples: SearchBar, FormField, Dropdown, CardHeader, PaginationControls, DatePicker.

Rule: if it combines atoms to accomplish one specific UI task, it is a Molecule.

### Organism

A distinct, self-contained section of the UI. Product-specific. May coordinate multiple molecules and atoms into a meaningful feature area.

Characteristics:

- Combines molecules and atoms into a complete interface section.
- May hold local feature state and trigger data fetching through hooks or services, never inline in atoms.
- Can connect to app state or context, but isolates it behind props or composables.
- Product-specific, usually tied to a domain.
- Reusable across pages of the same product, not universally portable.
- Should remain composable: avoid hardcoded external margins.

Examples: Header, Footer, ProductCard, LoginForm, NavigationMenu, DataTable, UserProfilePanel, HeroSection.

Rule: if it represents a full, meaningful section of the UI with its own identity, it is an Organism.

### Template (optional)

The skeleton of a page. Defines layout and slot positions for organisms. Contains no real content.

Skip this level if the framework provides its own layout primitive. In Nuxt, `app/layouts/` is the Template layer. Do not create `components/templates/`.

### Page (optional)

A template instance populated with real content and connected to the app.

Skip this level if the framework owns routing. In Nuxt, `app/pages/` is the Page layer. Do not create `components/pages/`.

## Classification Decision Tree

```text
Is it a single HTML element, design token, or icon with visual states only?
  YES -> Atom

Does it combine two or more atoms into one functional UI unit, with no API calls or app state?
  YES -> Molecule

Does it represent a complete, identifiable section of the UI and may use app state?
  YES -> Organism

Does it only define spatial layout and the framework does not own layouts?
  YES -> Template

Is it a specific route with real data and the framework does not own routing?
  YES -> Page
```

When in doubt, start from the bottom: check Atom first, then Molecule, then Organism.

## Rules for Decoupled Components

1. Props down, events up. Children do not reach up into the tree.
2. No hardcoded margins or positions on the outer wrapper. Position belongs to the parent.
3. No business logic below Organism. Atoms and molecules deal with UI state only.
4. Single Responsibility Principle. If the name needs a conjunction, split it.
5. Avoid prop drilling beyond two levels. Lift state to the Organism or Page.
6. No direct API calls in atoms or molecules. Data fetching belongs at Organism or Page level.

## Folder Structure

Respect the existing app structure. In this repository the hierarchy is:

```text
apps/web/app/
  components/
    atoms/
    molecules/
    organisms/
  layouts/     Template layer
  pages/       Page layer
```

Import direction:

```text
Page      -> Template, Organism, Molecule, Atom
Template  -> Organism, Molecule, Atom
Organism  -> Molecule, Atom
Molecule  -> Atom
Atom      -> no component imports
```

Never import upward. An Atom importing a Molecule is a bug.

## Co-location in Nuxt

Nuxt auto-imports components by filename. Use one component per file, PascalCase, no level suffix in the name. `Button.vue`, not `ButtonAtom.vue`. The folder is the level.

## Common Mistakes

| Mistake                              | Fix                                           |
| ------------------------------------ | --------------------------------------------- |
| Atom that makes an API call          | Move data fetching to Organism or Page        |
| Molecule with domain logic           | Strip it out and pass results as props        |
| Organism with hardcoded page margins | Let the layout position it                    |
| Page mixing routing and render logic | Separate data orchestration from presentation |
| God component                        | Split by responsibility and find the seam     |
| Duplicate `templates/` in Nuxt       | Use `app/layouts/`                            |

See `references/folder-patterns.md` and `references/classification-examples.md` for extended examples.
