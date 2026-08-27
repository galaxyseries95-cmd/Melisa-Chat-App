/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#1d211d',
    tint: '#24b877',

    // Core surfaces
    background: '#f7f5ef',
    foreground: '#1d211d',

    // Cards / elevated surfaces
    card: '#fffdfa',
    cardForeground: '#1d211d',

    // Primary action color (buttons, links, active states)
    primary: '#24b877',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#eef0e8',
    secondaryForeground: '#30362f',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#edf0e9',
    mutedForeground: '#7d847b',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#f3d24e',
    accentForeground: '#4b4115',

    // Destructive actions (delete, error states)
    destructive: '#ef4444',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#dfe4dc',
    input: '#dfe4dc',

    // Chat-specific surfaces
    header: '#f7f5ef',
    headerAction: '#ebece7',
    incomingBubble: '#fffdfa',
    outgoingBubble: '#dcffc4',
    bubbleTail: '#c8e8b2',
    wallpaperOverlay: 'rgba(246, 249, 244, 0.48)',
    composer: '#fffdfa',
    statusOnline: '#24b877',
    readReceipt: '#6c9e7a',
    datePill: 'rgba(255, 253, 250, 0.9)',
    callout: '#fff4c8',
    avatar: '#f4c83d',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 8,
};

export default colors;
