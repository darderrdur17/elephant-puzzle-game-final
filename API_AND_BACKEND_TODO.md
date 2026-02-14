# APIs & Backend: What Can Be Added

The **MVP is complete** with the existing APIs. Below are optional or future additions in terms of **APIs and backend** only.

---

## 1. No New API Required (Use What Exists)

- **Leaderboard / progress** – Teacher already gets data from `GET /api/game/session/[sessionId]/progress` and `GET /api/game/session/[sessionId]/leaderboard`. CSV download is done in the browser from that data.
- **Resume / save state** – `GET/POST /api/game/state` and `POST /api/game/complete` cover class games; solo uses localStorage only.

So for current features, **no new API is required**.

---

## 2. Optional APIs You Could Add

### 2.1 Real-time progress / leaderboard (optional)

- **Need:** Teacher sees live updates without refreshing.
- **Options:**
  - **A. No new API** – Front-end polls `GET /api/game/session/[sessionId]/progress` every 10–30 seconds.
  - **B. New API/channel** – e.g. Server-Sent Events (SSE) or WebSockets for “progress updated” events. More work, not required for MVP.

### 2.2 Teacher-defined famous quotes

- **Current:** Famous quotes are hardcoded in `lib/puzzle-types.ts` (`FAMOUS_QUOTES`).
- **Add:** Let teachers (or admins) manage the quote pool used in puzzles.
- **APIs to add:**
  - `GET /api/quotes/famous` – List famous quotes (e.g. by stage).
  - `POST /api/quotes/famous` – Add a famous quote (teacher/admin).
  - `PATCH /api/quotes/famous/[id]` – Edit.
  - `DELETE /api/quotes/famous/[id]` – Delete.
- **Backend:** Store famous quotes in DB (new table or reuse `Quote` with something like `isFamous: true` and no `sessionId`), and use them when building the quote list for a session.

### 2.3 Pause / resume game session

- **Current:** Session can be ACTIVE or COMPLETED (PATCH sets COMPLETED).
- **Add:** Allow “Pause” so no one can continue playing until the teacher resumes.
- **API change:**
  - **PATCH `/api/game/session/[sessionId]`** – Extend body to allow `status: 'PAUSED'` (and later `'ACTIVE'` to resume). Schema already has `SessionStatus` (ACTIVE, PAUSED, COMPLETED).
- **Front-end:** “Pause game” / “Resume game” on the teacher session page; join/play page checks status and shows “Game paused” when `PAUSED`.

### 2.4 Leave class (student)

- **Current:** Student can join a class; no “leave” flow.
- **Add:** Student can leave a class.
- **API to add:**
  - `POST /api/classes/leave` – Body: `{ classGroupId }`. Remove the current user from that class (delete `ClassGroupUser` row). Auth: only the user themselves.

### 2.5 Delete or archive class (teacher)

- **Current:** Teacher can create a class; no delete.
- **Add:** Teacher can delete (or archive) a class.
- **API to add:**
  - `DELETE /api/classes/[classGroupId]` – Teacher only; delete class (and optionally cascade to sessions/game states per your schema). Or soft-delete with an `archived` flag.

### 2.6 Health check (for deployment/monitoring)

- **Add:** Simple health endpoint for Vercel or uptime checks.
- **API to add:**
  - `GET /api/health` – Returns 200 and optionally checks DB (e.g. `prisma.$queryRaw('SELECT 1')`). No auth.

### 2.7 Student list for a class (teacher)

- **Current:** Teacher sees “progress” per game session (who played that session). Class detail page doesn’t list members.
- **Add:** “Who is in this class?” list.
- **API to add:**
  - `GET /api/classes/[classGroupId]/members` – Teacher only; returns list of users in that class (id, name, email). Uses existing `ClassGroupUser` + `User`.

---

## 3. Summary Table

| Item                         | New API?                    | Purpose |
|-----------------------------|-----------------------------|---------|
| Real-time progress          | No (poll existing) or SSE/WS | Live teacher view |
| Teacher-defined quotes      | Yes – CRUD famous quotes    | Editable quote pool |
| Pause game                  | Extend PATCH session        | Pause/resume session |
| Leave class                 | Yes – POST leave            | Student leaves class |
| Delete/archive class        | Yes – DELETE class          | Teacher removes class |
| Health check                | Yes – GET /api/health       | Deployment/monitoring |
| Class members list          | Yes – GET class members     | See who’s in class |

---

## 4. What You Have Today (no changes needed for MVP)

- Auth: register, sign in (NextAuth), session.
- Classes: list, create, join.
- Quotes: get by session, submit user quote.
- Game session: create, list, get one, end (PATCH), progress, leaderboard.
- Game state: get/save state, complete.

Nothing in this list is **required** for the current MVP; they are options if you want to extend the product or operations (e.g. health check for deployment).
