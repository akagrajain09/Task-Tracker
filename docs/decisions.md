# Decisions

### Decision 1 — Using `/api` Proxy

**Chose:** The frontend uses `/api` URLs. Vite forwards requests to the backend during development, and Vercel forwards them to Render in production.

**Rejected:** Calling the Render backend directly from the browser.

**Why:** It keeps communication on the same origin and makes cookie-based login easier without CORS issues.

### Decision 2 — JWT in httpOnly Cookies

**Chose:** Store the JWT (containing the user ID) in an `httpOnly` cookie with a 7-day expiry.

**Rejected:** Storing the token in `localStorage` or using server-side sessions.

**Why:** JavaScript cannot directly read an `httpOnly` cookie, making it safer than localStorage.

**Trade-off:** A stolen token remains valid until it expires. Token revocation can be added later.

### Decision 3 — Only Members Can Register

**Chose:** Public registration always creates a member account. Manager accounts are created using a seed script.

**Rejected:** Allowing users to select their role during registration.

**Why:** Users should not be able to create manager accounts themselves. The server controls user roles for security.

### Decision 4 — Archive Using a Flag

**Chose:** Use an `archived` field in the project. Archived projects are hidden from normal lists and can be viewed using `?archived=true`.

**Rejected:** Moving archived projects to separate collections or using a separate deletion system.

**Why:** It is simple to manage. Restoring a project only requires changing the flag, and its tasks remain connected.

Also, if a member tries to access a project they are not part of, the server returns a 404 error instead of 403.

**Why:** This prevents members from checking whether other clients' projects exist.