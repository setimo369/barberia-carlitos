import type { ThemeName } from './themes'

export const brand = {
  name: 'Carlito',
  tagline: 'Estilo y precision en cada corte',
  about: 'Cuidando tu imagen. Reserva en segundos y llega sin espera.',
  theme: 'Peluqueria' as ThemeName,
  logoUrl: '',
  heroImageUrl: '',
  locale: 'es-BO',
  countryCode: '591',
  social: {
    instagram: '',
    facebook: '',
    tiktok: '',
  },
}

export type Brand = typeof brand