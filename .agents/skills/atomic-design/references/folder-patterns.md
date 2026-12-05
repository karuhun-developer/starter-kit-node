# Folder Patterns and Project Structure

This reference covers how to organize atomic components across different project architectures. Always adapt to the existing project structure.

## Vue and Nuxt

```text
apps/web/app/
  components/
    atoms/
      AppButton.vue
      AppInput.vue
      AppBadge.vue
    molecules/
      FormField.vue
      SearchField.vue
      ConfirmDialog.vue
    organisms/
      AppSidebar.vue
      UsersTable.vue
      UserFormSheet.vue
  layouts/
    default.vue
    auth.vue
  pages/
    dashboard.vue
    settings/users.vue
```

Nuxt owns routing and layouts. Do not add `components/pages/` or `components/templates/`.

## Feature-Based Architecture

For larger apps, atomic components can live in two places:

- Shared global atoms and molecules live in `app/components/`.
- Feature-specific organisms live next to the feature when they are not reused.

```text
app/
  components/
    atoms/
    molecules/
    organisms/
  features/
    users/
      components/
        UsersTable.vue
        UserFormSheet.vue
      composables/
        useUsers.ts
```

Decision rule:

- Reusable across two or more features: `app/components/`.
- Used by one feature only: `app/features/<name>/components/`.

## Component File Anatomy

```text
ComponentName.vue
```

Use one file per component. Tests live next to the component only when the component has behavior worth testing.

## Import Direction Rules

```text
Page      -> Template, Organism, Molecule, Atom
Template  -> Organism, Molecule, Atom
Organism  -> Molecule, Atom
Molecule  -> Atom
Atom      -> no component imports
```

Never import upward. This creates circular dependencies and breaks portability.

## Naming Conventions

- PascalCase for component names and files.
- Name what it is, not what it does: `UserMenu`, not `RenderUserDropdown`.
- Prefer props for variants: `variant="primary"`, not `ButtonPrimary`.
- Avoid generic names: `ProductCard`, not `Card`.
- Avoid level suffixes: `Button`, not `ButtonAtom`.

## Atom and Molecule Boundary

| Question                                 | Lean Atom | Lean Molecule |
| ---------------------------------------- | --------- | ------------- |
| Does it render exactly one element?      | Yes       | No            |
| Does it combine multiple distinct atoms? | No        | Yes           |
| Does it have internal multi-part state?  | No        | Yes           |
| Is it domain-agnostic?                   | Yes       | Yes           |
| Would it make sense in any project?      | Yes       | Sometimes     |

Default: when unsure, classify as the lower level and promote when complexity justifies it.
