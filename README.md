# PDF Tool

A comprehensive PDF tools web and desktop application built with React, TypeScript, and Electron — inspired by PDF24. All PDF processing runs entirely in the browser with no file uploads to any server.

## Features

### Organize
- **Merge PDF** — Combine multiple PDFs into one file with drag-and-drop reordering
- **Split PDF** — Split into individual pages or custom page ranges
- **Reorder Pages** — Drag and drop to rearrange PDF pages
- **Delete Pages** — Select and remove unwanted pages
- **Extract Pages** — Extract specific pages into a new PDF

### Convert
- **PDF to Images** — Convert PDF pages to JPG or PNG at custom resolution
- **Images to PDF** — Combine JPG/PNG images into a single PDF

### Optimize
- **Compress PDF** — Reduce file size (metadata strip or full rasterization)
- **Rotate PDF** — Rotate individual pages 90°/180°/270°
- **Add Page Numbers** — Stamp page numbers with custom position and style

### Security
- **Add Watermark** — Text or image watermark with opacity, position, and rotation controls
- **Protect PDF** — Strip metadata (note: browser-based AES encryption is not supported)
- **Unlock PDF** — Remove encryption flags from protected PDFs

### Viewer
- **PDF Preview** — View and navigate PDFs with zoom controls

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Build tool | Vite 5 |
| Desktop | Electron 33 (via electron-vite) |
| Styling | Tailwind CSS v4 |
| PDF manipulation | pdf-lib 1.17.1 |
| PDF rendering | pdfjs-dist 4.x |
| Drag and drop | @dnd-kit/sortable |
| State management | Zustand 5 |
| Routing | React Router 6 |

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm 9 or later

### Install

```bash
npm install
```

### Development

Run as a web app in the browser:

```bash
npm run dev:web
```

Run as a desktop app (Electron) with hot reload:

```bash
npm run dev
```

### Build

Build the web app (outputs to `dist/web/`):

```bash
npm run build:web
```

Build the Electron app (outputs to `out/`):

```bash
npm run build
```

Build and package the desktop installer (outputs to `release/`):

```bash
npm run build:electron
```

## Project Structure

```
Pdftool/
├── electron/               # Electron main process
│   ├── main.ts             # Window creation, IPC handlers
│   └── preload.ts          # Context bridge (window.electronAPI)
│
├── src/
│   ├── App.tsx             # Router setup (hash for Electron, browser for web)
│   ├── index.html
│   ├── index.css           # Tailwind v4 base styles
│   ├── main.tsx
│   │
│   ├── components/
│   │   ├── layout/         # AppShell, Sidebar, Header
│   │   ├── common/         # DropZone, FileCard, ProgressOverlay, ToolCard, etc.
│   │   └── pdf/            # PdfPageGrid (DnD + lazy thumbnails), PdfViewer
│   │
│   ├── lib/
│   │   ├── pdf/            # One file per operation (merge, split, rotate, etc.)
│   │   ├── utils/          # cn, fileUtils, pdfWorker, parseRange
│   │   └── constants/      # Tool definitions and category metadata
│   │
│   ├── pages/              # One page component per tool
│   ├── store/              # Zustand store (theme, progress, recent files)
│   └── types/              # TypeScript types for PDF ops and Electron API
│
├── electron.vite.config.ts # Unified Electron + Vite build config
├── vite.web.config.mts     # Web-only Vite config
├── tsconfig.json           # References node + web configs
├── tsconfig.node.json      # Electron main/preload (Node.js context)
└── tsconfig.web.json       # React renderer (browser context)
```

## Key Design Decisions

**Client-side only** — All PDF operations use `pdf-lib` (manipulation) and `pdfjs-dist` (rendering). No files are ever sent to a server.

**Single codebase** — The same React app runs in both the browser and inside Electron. The router switches between `createHashRouter` (Electron's `file://` URLs) and `createBrowserRouter` (web).

**Lazy page thumbnails** — `PdfPageGrid` uses `IntersectionObserver` to render page thumbnails only as they scroll into view, keeping large PDFs performant.

**Compression strategy** — High quality mode strips metadata only (lossless). Medium/Low rasterize pages via pdfjs canvas to JPEG (effective for scanned PDFs, converts text PDFs to images).

## Known Limitations

- **PDF encryption** — `pdf-lib` v1.17.1 does not support AES password encryption. The Protect PDF tool strips metadata instead of encrypting. For true password protection, use the desktop version of Acrobat or similar.
- **Large PDFs** — Processing very large PDFs (200+ pages) may be slow in the browser due to JavaScript memory limits.
- **Format conversion** — Word/Excel to PDF conversion is not supported (requires a server-side tool).

## License

MIT
