# Agentic Coding API

A modern web API built with **Next.js 15** and **Bun** runtime.

## Prerequisites

- [Bun](https://bun.sh) (latest version)
- Node.js 18+ (for compatibility)

## Installation

```bash
bun install
```

## Development

Start the development server:

```bash
bun run dev
```

The API will be available at `http://localhost:3000`

## Available Endpoints

- **GET** `/` - Home page with API documentation
- **GET** `/api/health` - Health check endpoint
- **GET** `/api/status` - API status and uptime information

## Building for Production

```bash
bun run build
bun run start
```

## Project Structure

```
.
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   └── api/
│       ├── health/route.ts # Health check endpoint
│       └── status/route.ts # Status endpoint
├── next.config.js          # Next.js configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies and scripts
```

## Technology Stack

- **Framework**: Next.js 15
- **Runtime**: Bun
- **Language**: TypeScript
- **Styling**: CSS (inline for simplicity)

## License

MIT
