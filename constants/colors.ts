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
    text: '#18332D',
    tint: '#159A63',
    background: '#F4FBF7',
    foreground: '#18332D',
    card: '#FFFFFF',
    cardForeground: '#18332D',
    primary: '#159A63',
    primaryForeground: '#FFFFFF',
    secondary: '#E4F5EC',
    secondaryForeground: '#16714F',
    muted: '#EEF7F2',
    mutedForeground: '#78918A',
    accent: '#F7B84B',
    accentForeground: '#69460E',
    destructive: '#D95454',
    destructiveForeground: '#FFFFFF',
    border: '#DCECE3',
    input: '#DCECE3',
    navy: '#18332D',
    mint: '#CDEFE0',
    blue: '#4D9BE8',
    purple: '#8571DF',
    orange: '#F0A431',
    red: '#E56B74',
    teal: '#24A99B',
    success: '#159A63',
    white: '#FFFFFF',
    voiceBackground: '#090A0B',
    voiceSurface: '#17191B',
    voiceMuted: '#92969B',
    voiceWhite: '#FFFFFF',
  },
  radius: 18,
};

export default colors;
