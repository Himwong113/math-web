# Deployment Summary

This project is hosted with Docker Compose and Cloudflare Tunnel.

## Services

`docker-compose.yml` contains both runtime services:

- `app`: builds the Vite React app and serves it with nginx.
- `tunnel`: runs `cloudflare/cloudflared` and connects Cloudflare to the app.

There is no separate Cloudflare compose file. Run everything from the single
`docker-compose.yml` file.

## Ports

Use these ports exactly:

```text
Local browser URL:    http://localhost:5173
Docker host mapping:  5173:80
Cloudflare service:   http://app:80
```

Important: Cloudflare should use `http://app:80`, not `localhost:5173`.
Inside Docker, `app` is the service name and `80` is the nginx container port.
The `5173` port is only for local access from the host machine.

## Environment

Create `.env` from `.env.example`:

```bash
./run.sh --init
```

Then set one tunnel token variable. Preferred:

```bash
TUNNEL_TOKEN=your_cloudflare_tunnel_token_here
```

For compatibility, the runner and Compose file also accept:

```bash
CLOUDFLARE_TUNNEL_TOKEN=your_cloudflare_tunnel_token_here
CLOUDFLARE_API_TOKEN=your_cloudflare_tunnel_token_here
```

Do not commit `.env`.

## Commands

Start only the local app container:

```bash
./run.sh host
```

Start the app and Cloudflare tunnel:

```bash
./run.sh cloudflare
```

Stop containers:

```bash
./run.sh down
```

View app logs:

```bash
./run.sh logs
```

View tunnel logs:

```bash
./run.sh tunnel-logs
```

Clean stale containers:

```bash
./run.sh --clean
```

## Cloudflare Published Application

Set the public hostname route like this:

```text
Hostname:    math.himwong113.com
Path:        empty
Service URL: http://app:80
```

Expected public URL:

```text
https://math.himwong113.com
```

## Verification

Local app check:

```bash
curl -I http://localhost:5173
```

Expected result includes:

```text
HTTP/1.1 200 OK
```

Public Cloudflare check:

```bash
curl -I https://math.himwong113.com
```

Expected result includes:

```text
HTTP/2 200
```

Container status check:

```bash
docker-compose ps
```

Expected services:

```text
primary-math-learning
primary-math-learning-cloudflared
```

## IPv6 Note

`curl -6 https://math.himwong113.com` can fail on this homeserver because the
server does not have a public IPv6 default route. That does not mean the app or
Cloudflare Tunnel is broken. Use normal `curl` or `curl -4` for testing unless
public IPv6 is configured on the server and router.
