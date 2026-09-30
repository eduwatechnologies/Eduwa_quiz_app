export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  (process.env.NODE_ENV === 'development'
    ? 'http://10.51.186.90:4000/api'
    : 'https://api.eduwa.app/api');

export const STORAGE_KEYS = {
  accessToken: '@eduwa:auth:accessToken',
  refreshToken: '@eduwa:auth:refreshToken',
  tokenExpiry: '@eduwa:auth:tokenExpiry',
} as const;

export const TOKEN_PACKS = {
  'pack-500': { tokens: 500, priceNGN: 500 },
  'pack-1500': { tokens: 1500, priceNGN: 1200 },
  'pack-5000': { tokens: 5000, priceNGN: 3500 },
} as const;

export type TokenPackId = keyof typeof TOKEN_PACKS;
