# Decisions

## Decision 1 — Frontend reaches the API through a same-origin `/api` proxy

- **Chose:** The React app always calls relative `/api/...` URLs. In development Vite proxies `/api` to
  `localhost:5000`. In production a Vercel rewrite forwards `/api/*` to the Render server.
- **Rejected:** Calling the Render URL directly from the browser with CORS enabled.
- **Why:** I want the login token in an httpOnly cookie (Decision 2). Render (`onrender.com`) and Vercel
  (`vercel.app`) are different sites, so a cookie set by Render would be a third-party cookie, which
  Safari already blocks. Through the proxy the browser only ever talks to one origin, so the cookie is
  first-party, `SameSite=Lax` works, and I don't need the `cors` package at all.
