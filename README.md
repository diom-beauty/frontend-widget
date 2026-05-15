# DIOM Beauty Booking Widget

Embeddable online booking widget for DIOM Beauty salons.

## Quick Embed

```html
<div id="diom-booking-widget" data-tenant="your-salon-slug"></div>
<script src="https://widget.diombeauty.io/v1/widget.js"></script>
<script>DiomBookingWidget.init();</script>
```

## Full Configuration

```js
DiomBookingWidget.init({
  tenantSlug: 'your-salon-slug',   // required
  mountPoint: '#diom-booking-widget',
  apiBaseUrl: 'https://api.diombeauty.io',
  primaryColor: '#4355FF',
  language: 'ru',                   // 'ru' | 'en'
  showMasterStep: true,
  onSuccess: (bookingId) => console.log('Booked:', bookingId),
});
```

## Development

```bash
pnpm install
pnpm dev        # → http://localhost:5174
```

## Build

```bash
pnpm build      # → dist/widget.js + dist/widget.css
```

## Test

```bash
pnpm test
```

## Booking Flow

1. **Услуга** — choose service(s) with search + category filters
2. **Мастер** — pick specific master or "any available"
3. **Дата** — calendar picker (Russian locale)
4. **Время** — available time slots grid
5. **Данные** — name + phone + comment
6. **Успех** — confirmation code + summary

## Style Isolation

All widget styles are scoped to `.diom-widget-root`. The widget does NOT use Shadow DOM to keep bundle size minimal and ensure Tailwind utilities work correctly.

## API Mocks

Currently using mock responses (see `src/api/client.ts`). Replace `USE_MOCKS = false` and implement real endpoints when backend public API is ready:

- `GET /api/v1/public/{slug}/catalog`
- `GET /api/v1/public/{slug}/masters`
- `GET /api/v1/public/{slug}/availability`
- `POST /api/v1/public/{slug}/bookings`
