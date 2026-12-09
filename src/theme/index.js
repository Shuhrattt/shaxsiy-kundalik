// Ilovaning yagona dizayn tizimi: ranglar, oraliqlar, burchaklar va shriftlar.
// Barcha ekranlar shu qiymatlardan foydalanadi, shuning uchun dizayn izchil bo'ladi.

export const colors = {
  bg: '#F7F5F2',
  card: '#FFFFFF',
  cardAlt: '#F1EEE9',
  input: '#FFFFFF',
  border: '#E6E1DA',
  text: '#1F1B2E',
  muted: '#7A7487',
  primary: '#6D5BD0',
  primaryDark: '#5546B0',
  primarySoft: 'rgba(109, 91, 208, 0.12)',
  onPrimary: '#FFFFFF',
  success: '#22A35A',
  successSoft: 'rgba(34, 163, 90, 0.12)',
  danger: '#E0445A',
  dangerSoft: 'rgba(224, 68, 90, 0.10)',
  warning: '#D99A16',
  warningSoft: 'rgba(217, 154, 22, 0.12)',
  overlay: 'rgba(31, 27, 46, 0.45)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
};

export const typography = {
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  h2: { fontSize: 18, fontWeight: '700', color: colors.text },
  h3: { fontSize: 16, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  caption: { fontSize: 13, color: colors.muted },
};

// Planshet va keng ekranlarda kontent juda cho'zilib ketmasligi uchun.
export const MAX_CONTENT_WIDTH = 640;

export const shadow = {
  shadowColor: '#1F1B2E',
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};
