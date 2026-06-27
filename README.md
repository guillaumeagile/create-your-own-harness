# Agentic Coding API

Next.js 16 API built with Bun.

## Prerequisites

- [Bun](https://bun.sh) ≥ 1.3

## Setup

```bashrest
bun install
```

## Dev server

```bash
bun dev
```

Runs at [http://localhost:3000](http://localhost:3000).

## Build

```bash
bun run build
```

## API routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/health` | GET | Health check — returns `{ status, timestamp }` |
| `/api/status` | GET | Service info — returns `{ service, version, uptime, environment }` |
