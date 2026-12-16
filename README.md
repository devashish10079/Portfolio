# Devashish Kumar · Developer portfolio

An interactive 3D workspace built with Three.js. PR Galaxy contains 21 verified upstream merges across eight repositories. The server room racks open the projects behind Pulse, ScanSift, and ShopSphere. The laptop, phone, and bookshelf open the stack, coding profiles, and education.

## Preview

![Interactive portfolio showing the PR Galaxy, Server Room, and Dev Desk in one 3D workspace](docs/portfolio-preview.webp)

## Run locally

Use Node.js 20 or newer.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Run `npm run build` to produce the static site in `dist/`.

Drag the scene or focus it and use the arrow keys to rotate the camera. Click objects in the scene or choose the corresponding navigation controls. The details are also available through the page’s menus on devices without WebGL. Camera movement respects reduced-motion settings.

`data.js` holds the December 2026 GitHub PR snapshot. All three areas use procedural meshes and materials. The laptop screen is drawn with Canvas as a texture.
