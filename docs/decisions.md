# Decisions

### Decision 1 — Using `/api` Proxy

**Chose:** The frontend uses `/api` URLs. Vite handles them in development, and Vercel forwards them to Render in production.

**Rejected:** Calling the Render backend directly from the browser.

**Why:** It keeps frontend and backend communication on the same origin and makes cookie-based login easier without CORS issues.

### Decision 2 — JWT in Cookies

**Chose:** Store the JWT in an `httpOnly` cookie with a 7-day expiry.

**Rejected:** Storing the token in `localStorage` or using server-side sessions.

**Why:** JavaScript cannot directly read an `httpOnly` cookie, making it safer than localStorage.

**Trade-off:** A stolen token can remain valid until it expires. Adding token revocation would improve security.

### Decision 3 — Only Members Can Register

**Chose:** Public registration always creates a member account. Manager accounts are created separately using a seed script.

**Rejected:** Allowing users to select their role during registration.

**Why:** Users should not be able to create manager accounts themselves. The server controls user roles for security.