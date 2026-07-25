/** Zoho-inspired mobile design tokens — soft surfaces, clear module color, crisp type. */

export const colors = {
  primary: '#1A73E8',
  primaryDark: '#1557B0',
  primarySoft: '#E8F0FE',
  bg: '#F4F6F9',
  surface: '#FFFFFF',
  text: '#1A1D21',
  textSecondary: '#5F6368',
  muted: '#9AA0A6',
  border: '#E8EAED',
  success: '#0F9D58',
  successSoft: '#E6F4EA',
  warning: '#F9AB00',
  warningSoft: '#FEF7E0',
  danger: '#D93025',
  dangerSoft: '#FCE8E6',
  crm: '#E42527',
  crmSoft: '#FCE8E6',
  po: '#00897B',
  poSoft: '#E0F2F1',
  home: '#5C6BC0',
  homeSoft: '#E8EAF6',
  overlay: 'rgba(26, 29, 33, 0.45)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const shadow = {
  card: {
    shadowColor: '#1A1D21',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;
