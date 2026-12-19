# Property Images & Automatic WebP Optimization

Drop your real photos into the matching property folder:

```text
public/
  images/
    hero/
      hero.webp        (Hero banner)
    mytilinaios/
      1.webp           (Chanioti Sea-View Apartment 1 — #17880508)
      2.webp
      3.webp ...
    eleni/
      1.webp           (Chanioti Sea-View Apartment 2 — #15931138)
      2.webp
      3.webp ...
    kalokairaki/
      1.webp           (Villa Kalokairaki — #15820336)
      2.webp
      3.webp ...
```

## Optimize to WebP (200–400 KB target)

Optimize all folders in-place (JPG/PNG/JPEG/WebP):

```bash
bun run optimize-images
# or with Node:
npm run optimize-images
```

Import from an external folder and rename sequentially (`1.webp`, `2.webp`, ...):

```bash
bun run optimize-images -- --source "/path/to/your/photos" --slug mytilinaios --sequential
```

The backend automatically discovers extra `.webp`, `.jpg`, or `.png` photos inside each property folder via `GET /api/gallery-manifest`, so new photos appear in each house's gallery without needing to edit source code.
