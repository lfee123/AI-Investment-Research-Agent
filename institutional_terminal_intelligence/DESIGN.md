---
name: Institutional Terminal Intelligence
colors:
  surface: '#10131a'
  surface-dim: '#10131a'
  surface-bright: '#363941'
  surface-container-lowest: '#0b0e15'
  surface-container-low: '#191b23'
  surface-container: '#1d2027'
  surface-container-high: '#272a31'
  surface-container-highest: '#32353c'
  on-surface: '#e1e2ec'
  on-surface-variant: '#c2c6d6'
  inverse-surface: '#e1e2ec'
  inverse-on-surface: '#2e3038'
  outline: '#8c909f'
  outline-variant: '#424754'
  surface-tint: '#adc6ff'
  primary: '#adc6ff'
  on-primary: '#002e6a'
  primary-container: '#4d8eff'
  on-primary-container: '#00285d'
  inverse-primary: '#005ac2'
  secondary: '#b9c8de'
  on-secondary: '#233143'
  secondary-container: '#39485a'
  on-secondary-container: '#a7b6cc'
  tertiary: '#ffb786'
  on-tertiary: '#502400'
  tertiary-container: '#df7412'
  on-tertiary-container: '#461f00'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#d4e4fa'
  secondary-fixed-dim: '#b9c8de'
  on-secondary-fixed: '#0d1c2d'
  on-secondary-fixed-variant: '#39485a'
  tertiary-fixed: '#ffdcc6'
  tertiary-fixed-dim: '#ffb786'
  on-tertiary-fixed: '#311400'
  on-tertiary-fixed-variant: '#723600'
  background: '#10131a'
  on-background: '#e1e2ec'
  surface-variant: '#32353c'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  headline-sm:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '600'
    lineHeight: '1.4'
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.05em
  data-tabular:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  container-padding: 1.5rem
  gutter: 12px
  cell-padding-v: 8px
  cell-padding-h: 12px
  stack-gap-sm: 4px
  stack-gap-md: 16px
---

## Brand & Style
The design system is engineered for the high-stakes environment of institutional finance. It prioritizes **Intellectual Authority**, **Information Density**, and **Algorithmic Transparency**. Unlike consumer-facing fintech, this system treats data as the primary interface element rather than decoration.

The visual style is **Terminal-Inspired Modernism**. It leverages the precision of developer tools (Geist/Monospaced accents) combined with a rigorous, high-contrast dark-mode palette typical of Bloomberg or Reuters terminals. Every pixel serves a functional purpose, facilitating rapid pattern recognition for analysts managing billions in AUM. The "AI-native" aspect is expressed through technical precision—micro-animations of data streams, subtle "active" glows for processing agents, and clear visual hierarchies for automated reasoning.

## Colors
The palette is optimized for long-duration monitor usage in low-light trading environments. 

- **The Deep Core (#050816)**: Used for the primary workstation background to maximize contrast with data visualizations.
- **Institutional Blue (#3B82F6)**: Reserved for primary actions, active selection states, and significant AI insights.
- **Semantic Signals**: Success, Warning, and Danger colors follow standard financial conventions for P&L and risk indicators, but are slightly desaturated to prevent visual fatigue.
- **Borders (#1F2937)**: Essential for structural definition in high-density layouts. Used to separate modules without adding significant visual weight.

## Typography
Typography is a tool for precision. This design system utilizes **Geist** for its clean, technical aesthetic and high legibility at small sizes. 

- **Tabular Figures**: For all financial data and tickers, monospaced properties (JetBrains Mono) are mandatory to ensure vertical alignment of decimal points in tables.
- **Compact Scale**: The base body size is 14px, with 13px used for secondary metadata. This allows for approximately 20% more data on screen than standard SaaS products.
- **Labels**: Small-caps monospaced labels are used for axis titles, table headers, and AI status indicators to distinguish them from dynamic content.

## Layout & Spacing
This design system utilizes a **Multi-Column Workstation Layout**. Unlike standard fluid web layouts, this system treats the screen as a dashboard of "tiles" or "panes" that can be resized or toggled.

- **4px Grid System**: All margins and paddings are multiples of 4px to maintain tight, rigorous alignment.
- **Columns**: A 12-column grid is used within individual panes, but the primary workstation layout often features a 3-column split: (1) Research Navigation [Left], (2) Main Analysis/Charts [Center], (3) AI Reasoning/Agent Log [Right].
- **Density**: Components use "Compact" spacing by default. Gutters are kept to 12px to maximize the "Data-to-Ink" ratio.

## Elevation & Depth
In a terminal-style interface, depth is conveyed through **Tonal Layering** rather than traditional drop shadows.

- **Base Layer**: Background Primary (#050816).
- **Pane Layer**: Background Secondary (#0B1220) with a 1px border (#1F2937).
- **Interactive/Hover**: Surfaces shift to Surface Elevated (#1A2332). 
- **AI Focus**: A subtle 2px inner-glow (Primary Accent at 20% opacity) is used to highlight sections currently being analyzed by AI agents.
- **No Shadows**: Avoid box-shadows. Depth is purely a function of border-color contrast and surface-color value shifts.

## Shapes
The shape language is **Technical and Sharp**. Large radii are avoided as they waste valuable screen real estate in dense data grids.

- **Standard Elements**: 0.25rem (4px) corner radius. This provides just enough softness to distinguish UI from raw terminal text without appearing "bubbly."
- **Status Indicators**: Use square or very slightly rounded (2px) pips.
- **Decision Cards**: Hard edges (0px) on the bottom or top can be used to indicate "stacked" logic in the reasoning timeline.

## Components
Consistent styling across financial-grade components ensures the system feels like a singular, integrated tool.

- **Data Tables**: Zero-border on the left/right edges of cells. Hover states must highlight the entire row. Header rows use `label-caps` typography with a subtle background tint.
- **AI Agent Status**: 
    - *Live*: Pulsing Primary Accent pip.
    - *Processing*: Linear indeterminate progress bar (1px height) at the top of the pane.
    - *Complete*: Static Success green pip.
- **Decision Cards (INVEST, HOLD, PASS)**:
    - These are high-impact components. `INVEST` uses a subtle success-green border; `PASS` uses a danger-red border. Labels are bold and centered.
- **Reasoning Timelines**: A vertical line connecting "Evidence Modules." Each module represents a data point the AI considered.
- **Radar Charts**: Minimalist, no background fill, only high-contrast strokes. Grid lines should use the Border color (#1F2937) with 50% opacity.
- **Inputs**: Text fields are "Ghost Style"—only a bottom border in the default state, becoming a full-outline in the Primary Accent color on focus.