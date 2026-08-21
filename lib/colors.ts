export const palette = {
  primary: '#3EB9EF',
  primaryOpacity01: 'rgba(62, 185, 239, 0.1)',
  background: '#F6F6F6',
  white: '#FFFFFF',
  black: '#333333',
  grey: '#6E6E6E',
  greyFont: '#4C4C4C',
  greySoft: '#9AAEBB',
  greenSoft: '#12A774',
  greenOpacity01: '#E6F6F1',
  redSoft: '#E66E71',
  redOpacity01: '#FBECEC',
  yellowSoft: '#FFC34A',
  yellowOpacity01: '#FFF4E0',
};

export const STATUS_COLORS: Record<string, { text: string; bg: string }> = {
  menunggu_konfirmasi: { text: palette.yellowSoft, bg: palette.yellowOpacity01 },
  sedang_disiapkan: { text: palette.primary, bg: palette.primaryOpacity01 },
  proses_pengiriman: { text: palette.primary, bg: palette.primaryOpacity01 },
  terkirim: { text: palette.greenSoft, bg: palette.greenOpacity01 },
  confirmed: { text: palette.yellowSoft, bg: palette.yellowOpacity01 },
  delivered: { text: palette.greenSoft, bg: palette.greenOpacity01 },
  dibatalkan: { text: palette.redSoft, bg: palette.redOpacity01 },
};

export const PAYMENT_STATUS_COLORS: Record<string, { text: string; bg: string }> = {
  paid: { text: palette.greenSoft, bg: palette.greenOpacity01 },
  pending: { text: palette.yellowSoft, bg: palette.yellowOpacity01 },
  expired: { text: palette.redSoft, bg: palette.redOpacity01 },
  refunded: { text: palette.greySoft, bg: palette.background },
  partially_refunded: { text: palette.yellowSoft, bg: palette.yellowOpacity01 },
};
