# Design System Strategy: The Architectural Ledger

## 1. Overview & Creative North Star
This design system is built upon the Creative North Star of **"The Precision Vault."** In the world of personal finance, luxury isn't about gold leaf; it’s about the feeling of absolute technical accuracy, quiet confidence, and spatial clarity. 

We break the "generic SaaS" mold by moving away from boxed-in layouts and rigid grid lines. Instead, we use **Intentional Asymmetry** and **Tonal Depth** to create an editorial experience. This system treats financial data like high-end typography in a boutique magazine—using generous white space (negative space) and sophisticated layering to guide the eye rather than relying on heavy-handed UI boundaries.

## 2. Colors: Tonal Authority
The palette is rooted in 'Midnight Cobalt' and 'Electric Azure,' balanced by technical neutrals. We move beyond simple "colors" into "environmental layers."

### The "No-Line" Rule
**Explicit Instruction:** Use of 1px solid borders for sectioning is strictly prohibited. 
Structural boundaries must be defined solely through background color shifts or tonal transitions. To separate a navigation rail from a dashboard, use `surface-container-low` against a `surface` background. The eye should perceive the change in depth, not a "stroke."

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—stacked sheets of fine, matte paper or frosted glass.
- **Surface (Base):** The foundation of the app (`#031427`).
- **Surface-Container-Lowest:** Used for "inset" areas like search bars or secondary backgrounds.
- **Surface-Container-Highest:** Used for "elevated" cards that contain primary financial data.
*Rule: Always nest a higher container inside a lower one to create natural hierarchy without adding visual noise.*

### The "Glass & Gradient" Rule
To elevate the experience, use **Glassmorphism** for floating elements (e.g., mobile bottom sheets, modal overlays). Apply `surface_variant` with a 60-80% opacity and a 20px backdrop-blur. 
- **Signature Textures:** For main CTAs, do not use flat hex codes. Use a subtle linear gradient from `primary` (#adc6ff) to `primary_container` (#4d8eff) at a 135-degree angle to give the button a "machined" metallic finish.

## 3. Typography: Technical Elegance
We utilize a dual-font system to balance human approachability with mathematical precision.

*   **Display & Headlines (Manrope):** Our "Technical Voice." Manrope’s geometric structure feels like a modern blueprint. Use `display-lg` (3.5rem) for account balances to give them a sense of monumental importance.
*   **Body & Labels (Inter):** Our "Functional Voice." Inter is used for all transactional data and descriptions. Its high x-height ensures readability even at `label-sm` (0.6875rem) for complex expense categories.

**Hierarchy Note:** Use `title-lg` for card headers but keep them in `on_surface_variant` (muted) to allow the numerical data (the `headline-md`) to be the undisputed hero of the screen.

## 4. Elevation & Depth: The Layering Principle
We reject the "drop shadow" defaults of the early web. In this design system, depth is environmental.

### Tonal Layering
Depth is achieved by "stacking" surface tiers. Place a `surface_container_highest` card on a `surface_container_low` background. The subtle shift in hex value creates a soft, natural lift that feels integrated into the OS.

### Ambient Shadows
When a "floating" effect is mandatory (e.g., a primary action menu), shadows must be:
- **Large Blur:** 24px - 40px.
- **Low Opacity:** 4% - 8%.
- **Tinted:** Instead of pure black, use a semi-transparent version of `#000f21`. This ensures the shadow looks like a natural occlusion of the background azure tones.

### The "Ghost Border" Fallback
If a border is required for accessibility (e.g., input fields), use a **Ghost Border**: `outline_variant` at 15% opacity. It should be felt, not seen.

## 5. Components: Refined Primitives

### Buttons
- **Primary:** Gradient-filled (`primary` to `primary_container`), 12px (`xl`) rounded corners. Use `on_primary_container` for text to ensure high-contrast legibility.
- **Secondary:** Transparent background with a `Ghost Border`. Text in `primary_fixed`.
- **Tertiary:** No background, no border. Underline only on hover to maintain an editorial feel.

### Input Fields
- Avoid the "box" look. Use a `surface_container_low` background with a 12px radius. 
- On focus, transition the background to `surface_container_high` and animate a 2px `primary` bottom-border only. This mimics a high-end ledger entry.

### Cards & Lists
- **The Divider Ban:** Never use horizontal lines to separate transactions. 
- **The Spacing Alternative:** Use `Spacing 4` (1rem) of vertical white space or a subtle alternating background shift between `surface_container` and `surface_container_low`. 

### Specialized Component: The 'Trend Spark'
For income (`tertiary` / Emerald Grove) and expenses (`error` / Crimson Pulse), do not just use colored text. Use a micro-sparkline with a subtle glow (outer glow using the color at 20% opacity) to visualize the "pulse" of the user's money.

## 6. Do’s and Don’ts

### Do
- **Use Intentional Asymmetry:** Align large balances to the left, but place "Action Chips" (e.g., 'Transfer', 'Pay') in staggered positions to create a custom, bespoke layout.
- **Embrace Breathing Room:** If a screen feels "busy," increase the padding to `Spacing 8` or `12`.
- **Use Tonal Progression:** Ensure that as information becomes more specific/detailed, the surface it sits on becomes lighter (in dark mode) or darker (in light mode).

### Don't
- **Don't use 100% Opaque Borders:** This shatters the "Precision Vault" aesthetic and makes the app feel like a template.
- **Don't use Standard Shadows:** Avoid "dirty" grey shadows; always tint them with the background cobalt.
- **Don't Over-Color:** Keep 90% of the UI in the Neutral/Cobalt range. Save `tertiary` (Green) and `error` (Red) strictly for data points that require an emotional reaction (gain/loss).