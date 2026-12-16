# Devashish Kumar · Engineering portfolio

A standalone portfolio with an interactive 3D pull-request map, project server room, and developer desk. It uses HTML, CSS, JavaScript, and Canvas without a build step or external dependencies.

## Preview

![Devashish Kumar’s portfolio homepage and interactive PR Galaxy](docs/portfolio-preview.webp)

## Run locally

From the repository root, run:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [http://localhost:4173/](http://localhost:4173/).

- **PR Galaxy:** Drag or use the arrow keys to rotate the map. Select a repository and inspect its merged pull requests. The menus provide direct access to every entry.
- **Server Room:** Select a rack to read about Pulse, ScanSift, or ShopSphere.
- **Dev Desk:** Select the laptop, phone, or bookshelf to see the stack, coding profiles, and education.

`data.js` contains the verified December 2026 snapshot of 21 merged upstream pull requests across eight repositories. The three scene images are generated artwork stored under `media/`. The orbit map is drawn in real time.
