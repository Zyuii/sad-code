# SAD Code

A Claude Code-like multi-agent AI coding assistant for Mac. Built with Tauri 2 + React + TypeScript.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Tauri 2 (Rust) |
| Frontend | React 18 + TypeScript + Vite |
| State | Zustand |
| Markdown | marked + DOMPurify |

## Development

### Prerequisites

- Node.js 22+
- Rust 1.95+
- macOS 12+

### Quick Start

```bash
# Install dependencies
npm install

# Start dev server (frontend only)
npm run dev

# Start Tauri desktop app
cargo tauri dev
```

### Build

```bash
# Build for production
cargo tauri build
```

## Project Structure

```
sad-code/
├── src/                    # React frontend
│   ├── main.tsx           # Entry point
│   ├── App.tsx            # Root component
│   ├── App.css            # Global styles (dark theme)
│   ├── components/
│   │   ├── chat/          # Chat components
│   │   └── layout/        # Layout components
│   └── lib/               # Utilities
├── src-tauri/             # Tauri Rust backend
│   ├── src/lib.rs         # Tauri commands
│   ├── tauri.conf.json    # Window & build config
│   └── Cargo.toml         # Rust dependencies
├── index.html
├── package.json
└── vite.config.ts
```

## License

MIT
