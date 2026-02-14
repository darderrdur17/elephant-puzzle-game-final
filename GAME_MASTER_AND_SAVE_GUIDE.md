# Teacher Progress View, End Game, Leaderboard & Solo Save – Guide

This guide describes what was implemented and how to use it.

---

## 1. Teacher view of progress

### API
- **GET `/api/game/session/[sessionId]/progress`**  
  - **Who:** Teacher (or Admin) only.  
  - **Returns:** Session info (class name, difficulty, status, startedAt, endedAt) and **all students’ progress** for that game session: `userId`, `userName`, `userEmail`, `score`, `timeElapsed`, `stageComplete`, `quoteComplete`, `placedCount`, `phaseLabel`, `lastSaved`.  
  - **Phase labels:** e.g. “Not started”, “Stages: 2/4”, “Quotes: 3 placed”, “Completed”.

### Page
- **`/game-master/session/[sessionId]`**  
  - **Who:** Teacher (or Admin).  
  - **Shows:**  
    - Session: class name, difficulty, status (ACTIVE / COMPLETED).  
    - **Progress table:** each student with phase, score, time.  
    - **Leaderboard:** same data, sortable by **score** (default) or **time**.  
  - **Links:** “View progress” from Game Master dashboard and from the “Share this game link” modal after starting a game.

### How to use
1. Sign in as **Teacher**.  
2. Go to **Game Master** → start a game for a class → copy the share link.  
3. Click **“View progress”** (in the modal or from “Recent game sessions” on the dashboard).  
4. Open **`/game-master/session/[sessionId]`** to see the table and leaderboard; refresh to see updates.

---

## 2. End game / lock session

### API
- **PATCH `/api/game/session/[sessionId]`**  
  - **Who:** Teacher (or Admin) only.  
  - **Action:** Sets the session’s `status` to `COMPLETED` and sets `endedAt`.  
  - **Effect:** Students can no longer join or continue this game (join page shows “Game not active”).

### UI
- **“End game” button** on **`/game-master/session/[sessionId]`** (only when status is ACTIVE).  
  - Click → confirm → session is completed; button is no longer shown, status shows COMPLETED.

### How to use
1. Open the session progress page for an active game.  
2. Click **“End game”** and confirm.  
3. The session is locked; the share link will no longer allow join or continue.

---

## 3. Leaderboard

### Teacher side (session progress page)
- **`/game-master/session/[sessionId]`** includes a **Leaderboard** section:  
  - Toggle **“By score”** (default) or **“By time”**.  
  - Table shows all students who have played; sorted by score (desc) or time (asc).

### Student side (join page)
- **`/join/[sessionId]`**: when the game is ACTIVE and the student can join, a **“Top scores”** block shows the top 5 by score (from **GET `/api/game/session/[sessionId]/leaderboard`**).

### API
- **GET `/api/game/session/[sessionId]/leaderboard`**  
  - **Who:** Anyone in the class (student or teacher).  
  - **Returns:** Top 10 entries: `userName`, `score`, `timeElapsed`, `quoteComplete`.

---

## 4. Periodic save for solo play (localStorage)

### Behaviour
- **Solo games** (no `?session=...` in the URL) do **not** use the server for progress.  
- Progress is stored **only in the browser** under the key **`elephant-puzzle-solo`**:  
  - `difficulty`, `placedIds`, `timeElapsed`, `score`, `stageComplete`, `quoteComplete`.  
- **When it’s saved:**  
  - Every **~3 seconds** while playing.  
  - After **each piece** is placed (short delay).  
- **When it’s loaded:**  
  - On **`/play`** (no session param), if there is saved solo data with at least one placed piece, the play page shows **“Resume previous game (X pieces placed)”** and **“Start over”**.  
- **When it’s cleared:**  
  - User clicks **“Start over”**.  
  - User **completes** the solo game.

### Files
- **`lib/solo-storage.ts`**: `getSoloState()`, `setSoloState()`, `clearSoloState()`.  
- **`app/play/page.tsx`**: reads solo state on load; passes it to `PuzzleGame` for resume; clears on “Start over” and on game complete.  
- **`components/PuzzleGame.tsx`**: for non–class games, calls `setSoloState(...)` instead of `POST /api/game/state`.

### How to use (solo)
1. Go to **Play** (or Student → Play solo).  
2. Start a game; play for a bit.  
3. Close the tab or leave the site.  
4. Come back to **Play** on the **same device/browser**; you should see **“Resume previous game”** and **“Start over”**.  
5. Choose **Resume** to continue, or **Start over** to clear and begin again.

---

## 5. Quick reference – new/updated routes

| Method | Route | Purpose |
|--------|--------|--------|
| GET | `/api/game/sessions` | List teacher’s game sessions (for dashboard) |
| GET | `/api/game/session/[sessionId]/progress` | Teacher: full progress for one session |
| PATCH | `/api/game/session/[sessionId]` | Teacher: end game (lock session) |
| GET | `/api/game/session/[sessionId]/leaderboard` | Class members: top 10 scores |

**Pages:**
- **`/game-master/session/[sessionId]`** – Teacher progress view + leaderboard + End game button.  
- **Join page** – “Top scores” when joining an active game.

---

## 6. Suggested testing flow

1. **Teacher:** Create class → Start game → copy link → open “View progress” (table empty at first).  
2. **Student:** Join class (code) → open share link → join game → play and place some pieces.  
3. **Teacher:** Refresh progress page → see student row and leaderboard; click “End game” and confirm.  
4. **Student:** Open same join link again → see “Game not active”.  
5. **Solo:** Play from `/play` (no link) → leave and return to `/play` → see “Resume” / “Start over”.

If you want to extend this (e.g. export progress as CSV or show time-based leaderboard only for completed games), say what you’d like and we can wire it in.
