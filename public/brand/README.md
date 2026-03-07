# Sinergia Financiera — Branding Assets (Light/Dark)

## Estructura
- `light/`: logos e íconos pensados para fondos claros (PNG con fondo transparente)
- `dark/`: logos e íconos pensados para fondos oscuros (blanco, PNG con fondo transparente)
- `favicon/`: `favicon.ico` y PNGs comunes
- `svg/`: wrappers SVG (embed del PNG) para uso rápido en web
- `colors.json`: paleta base extraída del logo

## Recomendación de uso (Next.js / React)
- Header (light): `light/logo-full-w512.png`
- Header (dark): `dark/logo-full-w512.png`
- App icon / PWA: `light/logo-icon-512.png` (y tamaños derivados)

### Ejemplo CSS (backgrounds)
- Fondo claro: usar `light/*`
- Fondo oscuro: usar `dark/*`

