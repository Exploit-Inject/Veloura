# Veloura UI/UX Design System

## Brand Identity
Veloura embodies a **premium, minimal, modern, and trustworthy** luxury beauty aesthetic tailored for imported USA cosmetics in Bangladesh.

## Color Palette
Configured as CSS custom properties and Tailwind v4 theme tokens in `src/app/globals.css`:

| Token | Hex | Usage |
| --- | --- | --- |
| `--color-veloura-ivory` / `--background` | `#FAF7F2` | Primary page background |
| `--color-veloura-beige` / `--secondary` | `#F2ECE3` | Secondary surfaces & image placeholders |
| `--color-veloura-champagne` / `--accent` | `#E7DCCB` | Subtle highlights & hover states |
| `--color-veloura-charcoal` / `--primary` | `#1C1917` | Primary text, primary CTAs, strong contrast |
| `--color-veloura-rose` | `#B86B77` | Discount badges & muted feminine accents |
| `--color-veloura-gold` / `--ring` | `#B5945B` | Focus rings & subtle luxury accents |

## Typography
Configured in `src/app/layout.tsx`:
- **Display / Headings (`--font-veloura-serif`):** `Cormorant Garamond` (weights 400–700)
- **Body / UI (`--font-veloura-sans`):** `Plus Jakarta Sans` (weights 400–700)
- **Monospace (`--font-geist-mono`):** `Geist Mono`

## Component Library
### shadcn/ui Primitives (`src/components/ui/`)
`button`, `input`, `label`, `select`, `dialog`, `alert-dialog`, `dropdown-menu`, `card`, `badge`, `separator`, `skeleton`, `sonner`, `sheet`.

### Shared Storefront & App Components (`src/components/shared/`)
- `PriceDisplay`, `formatBDT`, `getDiscountPercentage` (`price-display.tsx`)
- `ProductCard` & `ProductCardSkeleton` (`product-card.tsx`)
- `Breadcrumbs` (`breadcrumbs.tsx`)
- `Pagination` (`pagination.tsx`)
- `EmptyState` (`empty-state.tsx`)
- `ErrorState` (`error-state.tsx`)
- `ConfirmDialog` (`confirm-dialog.tsx`)
