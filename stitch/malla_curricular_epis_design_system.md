---
name: "Malla Curricular EPIS"
description: "Clean, accessible academic design system for the Interactive Curriculum Grid of the Escuela Profesional de Ingeniería de Sistemas (Plan 2018 Reajustado)."
---

## Overview

**Malla Curricular Interactiva** is an academic planning and curriculum-tracking web application for the **Escuela Profesional de Ingeniería de Sistemas (Plan 2018 Reajustado)**. The interface is exclusively in Spanish and prioritizes clarity, scannability, and WCAG AA accessibility across dense multi-semester course data.

The visual style is **Corporate / Modern Academic**: crisp white course cards with soft structural borders, small rounded corners, a light neutral canvas (`#FAF8FF`), and a restrained indigo-blue primary (`#0037B0`) paired with strictly semantic colors for course categories and enrollment states. No state is ever communicated by color alone—every status pairs its color with an explicit icon (such as an open or closed lock) and visible Spanish text.

## Colors

The palette separates **neutral structural surfaces**, **primary academic actions**, **course type indicators** (used strictly on the 4 px left card stripe and small type badge), and **reserved course status colors** (never used decoratively).

- **Primary & Surfaces:** Derived from `#1D4ED8` for crisp academic authority and high legibility in light mode (with full dark-mode tokens defined).
- **Course Type Colors (Left 4 px stripe & badge only):**
  - `type-general`: Blue (`#2563EB`) for General Studies.
  - `type-especifico`: Amber (`#D97706`) for Specific Engineering courses.
  - `type-especialidad`: Purple (`#7C3AED`) for Specialty courses.
  - `type-extracurricular`: Slate Gray (`#475569`) for Extracurricular activities.
- **Course Status Colors (Reserved exclusively for course states):**
  - `status-available`: Deep Green (`#15803D`) for *"Se habilita"*.
  - `status-open-path`: Soft Emerald (`#047857` / `#ECFDF5`) for *"Camino abierto"*.
  - `status-blocked`: Red (`#B91C1C`) for *"Bloqueado por <código>"*.
  - `status-retake`: Red Border (`#DC2626`) for *"Volver a llevar"* (failed course).
  - `status-locked`: Muted Slate (`#64748B`) for courses that cannot be marked yet due to missing credit minimums.

```yaml
colors:
  type-general: "#2563EB"
  on-type-general: "#FFFFFF"
  type-general-bg: "#EFF6FF"
  on-type-general-bg: "#1E40AF"
  type-especifico: "#D97706"
  on-type-especifico: "#2A2A2A"
  type-especifico-bg: "#FFFBEB"
  on-type-especifico-bg: "#92400E"
  type-especialidad: "#7C3AED"
  on-type-especialidad: "#FFFFFF"
  type-especialidad-bg: "#F5F3FF"
  on-type-especialidad-bg: "#5B21B6"
  type-extracurricular: "#475569"
  on-type-extracurricular: "#FFFFFF"
  type-extracurricular-bg: "#F1F5F9"
  on-type-extracurricular-bg: "#334155"
  status-available: "#15803D"
  on-status-available: "#FFFFFF"
  status-available-bg: "#DCFCE7"
  on-status-available-bg: "#14532D"
  status-open-path: "#047857"
  on-status-open-path: "#FFFFFF"
  status-open-path-bg: "#ECFDF5"
  on-status-open-path-bg: "#065F46"
  status-blocked: "#B91C1C"
  on-status-blocked: "#FFFFFF"
  status-blocked-bg: "#FEF2F2"
  on-status-blocked-bg: "#991B1B"
  status-retake: "#DC2626"
  on-status-retake: "#FFFFFF"
  status-retake-bg: "#FFF5F5"
  on-status-retake-bg: "#991B1B"
  status-locked: "#64748B"
  on-status-locked: "#FFFFFF"
  status-locked-bg: "#F8FAFC"
  on-status-locked-bg: "#475569"
  arrow-math: "#DC2626"
  arrow-systems: "#7C3AED"
  arrow-infra: "#854D0E"
  arrow-comm: "#2563EB"
  arrow-thesis: "#0284C7"
  arrow-security: "#1E3A8A"
  arrow-algebra: "#15803D"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#4D5B94"
    on-secondary: "#FFFFFF"
    secondary-container: "#B0BEFE"
    on-secondary-container: "#3D4C83"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#1A1B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E8E7F3"
    surface-container-highest: "#E2E1ED"
    on-surface: "#1A1B23"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#B7C4FF"
    on-secondary: "#1D2C63"
    secondary-container: "#35437B"
    on-secondary-container: "#A4B2F1"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E2E1ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#282932"
    surface-container-highest: "#33343D"
    on-surface: "#E2E1ED"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#E2E1ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#2151DA"
```

## Typography

All interface copy uses **Inter** for maximum legibility in dense 10-column academic grids, paired with **JetBrains Mono** for course codes (`IS-281`), credit counts, and tabular numerical summaries. All metrics and credit counters use `tabular-nums`.

```yaml
typography:
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 10px
    fontWeight: 600
    lineHeight: 12px
    letterSpacing: 0.3px
  mono-code:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Desktop-First Fluid Grid** (`min-width: 1280px` optimal, horizontally scrollable 10-column curriculum grid) that collapses cleanly into a **Single-Column Collapsible Accordion List** on mobile viewports (`< 768px`), one collapsible block per semester. A strict `4px` base spacing scale keeps compact 180 px course cards aligned across all 10 semester columns.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Low-Contrast Outlines** and tonal surface stepping (`surface` `#FAF8FF` behind `surface-container-lowest` `#FFFFFF` cards) rather than heavy drop shadows. Course cards use a crisp `1px` border (`outline-variant`), while elective courses use a `1px` dashed border (`border-dashed`) to distinguish them immediately without visual clutter. Interactive focus and selected states use a `2px` primary ring.

## Shapes

Corners are intentionally small and academic—crisp enough for dense 10-column alignment while remaining approachable. Course cards and inputs use `8px` (`DEFAULT`), compact segmented buttons and badges use `4px` (`sm`), and filter chips use `9999px` (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and functional. Hovering a course card or toggling a segmented status button transitions background and border colors within `120ms`. Expanding mobile semester accordions or opening the side detail drawer decelerates smoothly over `200ms`. All transitions honor `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language:** Exclusively Spanish across all labels, navigation, badges, and empty/error states.
- **Tone of voice:** Clear, academic, direct, and encouraging. Avoids jargon and keeps action labels concise.
- **Capitalisation:** Sentence case for headings, buttons, and status labels (*"Aprobar semestre"*, *"Se habilita"*, *"Camino abierto"*). Course codes are always uppercase (`IS-281`, `LE-181`).
- **Accessibility & Exact Copy:** Every form control has an explicit `<label>`. Every course status uses both an icon and visible text (*"Se habilita"*, *"Camino abierto"*, *"Bloqueado por IS-482"*, *"Volver a llevar"*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
