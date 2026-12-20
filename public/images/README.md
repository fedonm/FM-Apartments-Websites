# Property Images & Automatic WebP Optimization

Organize your real photos directly inside each residence's room folders:

```text
public/
  images/
    hero/
      hero.webp        (Hero banner)
    mytilinaios/       (Seagull's Retreat 1 — #17880508)
      bedrooms/
      living/
      kitchen/
      bathroom/
      balcony/
    eleni/             (Seagull's Retreat 2 — #15931138)
      bedrooms/
      living/
      kitchen/
      bathroom/
      balcony/
    kalokairaki/       (Villa Kalokairaki — #15820336)
      bedrooms/
      living/
      kitchen/
      bathroom/
      balcony/
```

## Optimize to WebP (200–400 KB target)

Optimize all folders and room subfolders in-place (JPG/PNG/JPEG/WebP):

```bash
bun run optimize-images
# or with Node:
npm run optimize-images
```

The backend automatically discovers `.webp`, `.jpg`, `.jpeg`, or `.png` photos inside each room folder via `GET /api/gallery-manifest`, matching them automatically to the matching Gallery filter tab (`Bedrooms`, `Living Room`, `Kitchen`, `Bathroom`, `Balcony`).
