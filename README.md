# Primary Math Learning

A LeetCode-style problemset UI for primary school math activities. Built with React and Vite.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Docker

See [docs/deployment-summary.md](docs/deployment-summary.md) for the full Docker
and Cloudflare hosting summary.

### Host the React app in a container

```bash
./run.sh host
```

Open http://localhost:5173

You can also run Docker Compose directly:

```bash
docker compose up --build -d app
```

On Docker installs that use the legacy command, use `docker-compose` instead of
`docker compose`.

Stop the container with:

```bash
./run.sh down
```

### Host with Cloudflare tunnel

Create a `.env` file with your tunnel token:

```bash
TUNNEL_TOKEN=your_cloudflare_tunnel_token_here
```

For compatibility, `./run.sh` also accepts `CLOUDFLARE_TUNNEL_TOKEN` or
`CLOUDFLARE_API_TOKEN` and maps either one to `TUNNEL_TOKEN` for Cloudflare.

Start the app and Cloudflare tunnel together:

```bash
./run.sh cloudflare
```

In Cloudflare, set the published application service URL to:

```text
http://app:80
```

The local host port remains:

```text
http://localhost:5173
```

You can also run Docker Compose directly:

```bash
docker compose up --build -d
```

View tunnel logs with:

```bash
./run.sh tunnel-logs
```

First-time setup can copy the example env file:

```bash
./run.sh --init
```

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Cloudflare Workers

This is configured as a static-assets Worker in `wrangler.jsonc`:

- Cloudflare uploads the Vite output from `dist/`.
- The root URL `/` is served by `dist/index.html`.
- Unknown paths fall back to `dist/index.html`, allowing React Router to handle
  `/activity/:activityId` in the browser.

Deploy it with:

```bash
npx wrangler login
npm run deploy
```

## Data

Activities are defined in `src/data/problems.js` (mirrored in `_data/grades.yml`).

## Progress

Completion status is stored in `localStorage` under the key `primarymath_progress`.
