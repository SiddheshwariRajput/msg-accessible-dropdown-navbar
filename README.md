# Northstar — Accessible Multi-Level Navbar

A responsive, keyboard-accessible multi-level navigation demo built with **HTML5, CSS3 and vanilla JavaScript**. It uses only the Google Fonts Lexend CDN as an external dependency.

## Files

- `index.html` — semantic navigation, sample content and three-level submenu structure.
- `style.css` — design tokens, desktop flyouts, mobile disclosure layout, focus styling and reduced-motion support.
- `script.js` — roving tabindex, keyboard interaction, delayed pointer closing and submenu placement.

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser. No build step or package install is required.
3. For a local server, run `python -m http.server 8000` in this directory and visit `http://localhost:8000`.

## Keyboard behavior

- **Tab / Shift+Tab:** enter or leave the navigation; one top-level menu item is in the tab sequence.
- **Left / Right:** move between top-level items; in nested menus, Right opens a submenu and Left returns to its parent (direction-aware).
- **Down / Up:** open a top-level submenu / move through the current menu.
- **Enter / Space:** open or close a submenu, or activate a leaf item.
- **Escape:** close the current submenu and return focus to its opener; from the top level, close open branches.
- **Home / End:** move to the first / last item in the current menu.
- **Pointer:** hover opens branches; closing is delayed by 150 ms to allow moving into the flyout.

## Responsive behavior

At widths below **900 px**, the navbar changes to a Menu disclosure button and a vertical nested list. Submenus become inline panels and the same menu keyboard handling remains enabled.

## Accessibility notes

- Uses `role="menubar"`, `role="menu"` and `role="menuitem"` with `aria-haspopup`, `aria-expanded` and `aria-controls`.
- Roving `tabindex` is maintained within each menu.
- Focus rings are visible and are never removed without a replacement.
- Includes a skip link, accessible labels, status announcement for demo leaf actions and `prefers-reduced-motion`.
- Submenu placement checks viewport space and flips left when a right-side flyout would overflow.

**Implementation note:** ARIA menu/menubar widgets are application-style navigation and require the documented arrow-key behavior. For ordinary website navigation, a disclosure-navigation pattern using nested lists and buttons/links is often simpler and more familiar to assistive technology. This demo intentionally follows the requested menubar pattern.

## Manual keyboard test checklist

- [ ] Tab to the nav; verify only one top-level item is a tab stop.
- [ ] Use Left/Right to move through top-level items and verify focus visibly changes.
- [ ] Press Down on Products; verify first submenu item receives focus.
- [ ] Use Down/Up, Home and End within a submenu.
- [ ] Press Right on Platform to open its child menu; navigate to Integrations and open the third level.
- [ ] Press Left or Escape; verify the submenu closes and focus returns to its parent trigger.
- [ ] Press Enter and Space on a branch; verify it toggles and `aria-expanded` updates.
- [ ] Hover a branch, move into its panel, and confirm it does not vanish immediately; verify delayed close is about 150 ms.
- [ ] At a narrow viewport, open Menu and test nested navigation with the same keys.
- [ ] Test at 360 px, 768 px, 1024 px and 1440 px; confirm no horizontal page scrolling.
- [ ] Check visible focus, screen-reader announcements, browser console and reduced-motion preference.

## Replace demo actions

The leaf items currently announce a selection in a live status region. Replace the leaf buttons with real destinations or route handlers as needed. If using links, preserve keyboard focus and adapt the activation behavior appropriately.
