---
name: Neo-Noire Social
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c4c9ac'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8e9379'
  outline-variant: '#444933'
  surface-tint: '#abd600'
  primary: '#ffffff'
  on-primary: '#283500'
  primary-container: '#c3f400'
  on-primary-container: '#556d00'
  inverse-primary: '#506600'
  secondary: '#ffb1c3'
  on-secondary: '#66002c'
  secondary-container: '#ff4b89'
  on-secondary-container: '#590026'
  tertiary: '#ffffff'
  on-tertiary: '#00363a'
  tertiary-container: '#7df4ff'
  on-tertiary-container: '#006f77'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#c3f400'
  primary-fixed-dim: '#abd600'
  on-primary-fixed: '#161e00'
  on-primary-fixed-variant: '#3c4d00'
  secondary-fixed: '#ffd9e0'
  secondary-fixed-dim: '#ffb1c3'
  on-secondary-fixed: '#3f0019'
  on-secondary-fixed-variant: '#8f0041'
  tertiary-fixed: '#7df4ff'
  tertiary-fixed-dim: '#00dbe9'
  on-tertiary-fixed: '#002022'
  on-tertiary-fixed-variant: '#004f54'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Montserrat
    fontSize: 48px
    fontWeight: '900'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  display-lg-mobile:
    fontFamily: Montserrat
    fontSize: 36px
    fontWeight: '900'
    lineHeight: '1.1'
  headline-lg:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '800'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '800'
    lineHeight: '1.2'
  body-lg:
    fontFamily: Montserrat
    fontSize: 18px
    fontWeight: '500'
    lineHeight: '1.6'
  body-md:
    fontFamily: Montserrat
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-bold:
    fontFamily: Montserrat
    fontSize: 14px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.05em
  button-text:
    fontFamily: Montserrat
    fontSize: 16px
    fontWeight: '800'
    lineHeight: '1'
spacing:
  base: 8px
  gutter: 16px
  margin-mobile: 20px
  margin-desktop: 40px
  stack-gap: 24px
---

## Brand & Style
The design system adopts a **Dark Neo-Brutalist** aesthetic. It is engineered for a high-energy "Buddy Finder" platform, targeting a demographic that values expressive, raw, and high-impact interfaces. The brand personality is unapologetic, energetic, and digital-first.

The visual language relies on a "midnight" foundation contrasted with aggressive neon accents. Key stylistic hallmarks include:
- **Bold Structurality:** Thick, high-contrast borders that define the grid.
- **Vibrant Functionalism:** Using neon colors not just for decoration, but as primary action drivers.
- **Deep Spatiality:** A flat, layered approach where depth is communicated through hard strokes rather than soft shadows.
- **Intentional Friction:** High-contrast interactions that demand attention and evoke a sense of urgency and excitement.

## Colors
The palette is optimized for maximum vibrance on deep charcoal backgrounds.

- **Primary (Cyber Lime):** Used for primary calls to action, active states, and success indicators. It provides the highest luminosity against the dark base.
- **Secondary (Hot Pink):** Used for secondary interactions, notifications, and "lifestyle" elements.
- **Tertiary (Electric Blue):** Reserved for links, info states, and variety in data visualization.
- **Neutral/Surface:** The background is a deep charcoal (`#121212`), with cards and containers using a slightly lighter `#1E1E1E` to maintain structural visibility without losing the dark-mode aesthetic.
- **Borders/Lines:** Pure white (`#FFFFFF`) or high-contrast grey (`#E0E0E0`) is used for all structural strokes to maintain the Brutalist "wireframe" feel.

## Typography
The system utilizes **Montserrat** across all levels to reinforce a bold, urban, and geometric feel.

- **Headlines:** Use ExtraBold (800) or Black (900) weights. Letter spacing is tightened on larger displays to create a "blocky" editorial look.
- **Body:** Medium (500) weight is preferred for body text on dark backgrounds to prevent "haloing" and improve legibility compared to thinner weights.
- **Labels:** Always uppercase with increased letter spacing for a technical, utilitarian appearance.
- **Hierarchy:** Contrast is achieved through weight and scale rather than color variation. Most text remains white or high-contrast neon.

## Layout & Spacing
The layout follows a **Rigid Grid** philosophy typical of Neo-Brutalism.

- **Grid:** A 12-column fluid grid for desktop and a 4-column grid for mobile. 
- **Gutters:** Tight gutters (16px) to keep elements feeling packed and energetic.
- **Margins:** Generous outer margins to frame the high-contrast content.
- **Spacing Rhythm:** Based on an 8px power-of-two scale. Elements should feel "snapped" to the grid. 
- **Hard Offsets:** Instead of traditional padding, components often use "hard offsets" where content is intentionally pushed against the bold borders.

## Elevation & Depth
This design system rejects soft shadows and blurs in favor of **Hard Strokes and Tonal Offsets**.

- **Bold Borders:** Every container, card, and button must have a 2px to 4px solid border. In dark mode, these are primarily white or primary neon colors.
- **The "Brutalist Shadow":** Depth is created using a 100% opaque, non-blurred offset shadow. For example, a card may have a Cyber Lime "shadow" that is simply a solid rectangle offset by 4px or 8px behind the main surface.
- **Tiers:** 
  - Level 0: Background (#121212)
  - Level 1: Surface (#1E1E1E) with White border.
  - Level 2: Surface (#1E1E1E) with Neon border and solid Neon offset.

## Shapes
The shape language is strictly **Sharp (0px roundedness)**. 

Every element—including buttons, input fields, cards, and avatars—uses 90-degree corners. This reinforces the raw, structural nature of the Neo-Brutalist style and ensures the bold borders meet at clean, impactful points. 
- **Exceptions:** Icons and logo marks may contain curves, but all UI containers must remain rectangular.

## Components
- **Buttons:** 
  - *Primary:* Cyber Lime background, black text, 2px black inner border, 4px white hard-offset shadow.
  - *Secondary:* Black background, white text, 2px white border, 4px Hot Pink hard-offset shadow.
- **Cards:** Background `#1E1E1E`, 2px white border. On hover, the border changes to the Primary accent color and a solid offset shadow appears.
- **Input Fields:** Black background, 2px white border. On focus, the border becomes Cyber Lime with a 4px Cyber Lime hard-offset. Placeholder text in mid-grey.
- **Chips/Badges:** Small, sharp-edged boxes with Primary or Secondary backgrounds and black text. Used for "Interests" or "Status."
- **Lists:** Separated by 2px white horizontal strokes. No rounded corners between items.
- **Checkboxes/Radios:** Large 24px squares with 2px white borders. Checked state fills the box entirely with Primary color and a black "X" or "Check" mark.
- **Avatars:** Strictly square. Use a 2px white border to separate user photos from the dark background.