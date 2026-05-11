export const colors = {
  // Main app background. Used for full-screen surfaces and the darkest spaces in the app.
  background: '#08090B',

  // Primary card surface. Used for panels, settings boxes, analysis rows, and major sections.
  card: '#12151A',

  // Secondary card surface. Used for nested controls, graph areas, inactive pills, and subtle depth.
  cardSecondary: '#1B2028',

  // Primary readable text. Used for titles, important values, and active navigation states.
  textPrimary: '#F3EFE7',

  // Secondary readable text. Used for labels, descriptions, helper copy, and quiet metadata.
  textSecondary: '#AFA79A',

  // Main brand accent. Used for primary buttons, progress fills, selected states, and strong highlights.
  accent: '#B7864B',

  // Softer premium accent. Used for borders, graph lines, badges, and secondary highlights.
  accentSecondary: '#D4B17A',

  // Subtle divider and outline color. Used for card borders, graph grid lines, and inactive controls.
  border: '#2A303A',

  // Positive state color. Used for completion, success, and strong forward progress.
  success: '#7EAD6F',

  // Caution state color. Used for warnings, attention states, and soft locked messaging.
  warning: '#C99A4A',

  // Error state color. Used for failed recordings, destructive actions, and danger states.
  danger: '#9F4A43',

  // Shadow color. Used for card elevation and premium depth without introducing harsh pure black.
  shadow: '#030405',

  // Overlay color. Used behind modals and temporary focus states.
  overlay: 'rgba(8, 9, 11, 0.72)',
};

export const dayColors = {
  background: '#EEE8DF',
  card: '#FFFBF4',
  cardSecondary: '#F1E6D8',
  textPrimary: '#171512',
  textSecondary: '#6B6258',
  accent: colors.accent,
  accentSecondary: '#7B6039',
  border: '#D5C7B4',
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  shadow: '#2A231C',
  overlay: 'rgba(8, 9, 11, 0.48)',
};

export const themeAliases = {
  surface: 'card',
  surfaceAlt: 'cardSecondary',
  elevated: 'cardSecondary',
  accentSoft: 'accentSecondary',
  text: 'textPrimary',
  muted: 'textSecondary',
  subtle: 'textSecondary',
  buttonText: 'background',
};
