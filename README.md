# Damiano’s Practice

Damiano's practice with Tanner: strength sessions now, with room for running and more later. Built on the Strength Rebuild app's engine and rest timer, with its own palette (sky, coral, oxblood, mauve, dark earth) and a maple-samara ornament. Static PWA with no build step, served by GitHub Pages.

## Handstand play (v2.1, Dec 2026)

`#/handstand`, Home's fifth door (*Handstand play · Crawl + wall exits*). Instructional only: nothing is logged, and `handstand.js` never reads or writes `damiano-state-v1`. Kept in its own `handstand.js` / `handstand.css` with three hooks in `app.js` (the route, the Home door, the update guard).

- Tanner's approved copy: the bear-to-crab crawl, chest-to-wall exits, and the optional hold. No wall timer, no hold target.
- **Crawl demo:** the unlisted upload `L78d2nFBWlw`, privacy-enhanced embed, loaded only on tap (nothing from YouTube before that), plus *Open in YouTube*. Opening it pauses the crawl timer; starting or resuming the timer closes it.
- **Crawl timer (2:00):** starts on tap; pause, resume, reset. Cues at 0:30 / 1:00 / 1:30 on screen, with a bell at each and two at 2:00 (*Bell at each cue: On / Off*, On by default). No voice. The timer *is* `sounds/crawl-timer.mp3` (2:05 of silence with a bell made from sine waves; `sounds/make-crawl-timer.py` rebuilds it, then `ffmpeg -i track.wav -ac 1 -b:a 64k crawl-timer.mp3`), played from memory as a blob: the bells ring on time with the phone locked, like the running audio, and offline once cached. The clock reads the track's position; lock-screen pause/play are followed. Bell off, or the file unavailable: silent, on wall-clock time. Leaving the page or Reset stops it. An app update waits while the crawl runs or the demo is open.

## Look and motion (v2.0, Dec 2026)

A redesign of how the app looks and moves. Every function, the storage key and the saved data are unchanged.

- **A page, not cards.** Type sits on the dark earth. Each screen has at most one raised panel (Home's Strength, Strength's *Up next*, the latest note); everything else is plain rows. Settings keeps its grouped lists.
- **Type.** One face and one weight for words (system, 400; 500 only on a filled button), one grey (mauve) for every second line, four word sizes (15 / 17 / 22 / 34) plus one display size (46) used once, for *Strength* on Home. Barlow Condensed is kept for numbers only. No capitals.
- **Home.** Greeting, the Strength panel with the samara, then four doors as rows with one grey line each. On launch the page rises into place and the samara falls into its corner (under a second, nothing to skip).
- **Session.** One line per lift: ring, name over target, today's number. A pair is joined by a line between its rings. Tapping a lift opens its **sheet**: cue, warm-up and technique note, the filming request, load / reps / RIR, the sets banked, a note, and *Log set n of m* (the same tap as the ring). A finished lift's sheet shows its sets and *Clear these sets*.
- **Rest dock.** A floating bar at the bottom: the set trail, the two rest buttons, the running clock, *Rest done*. States cross-fade; none cuts.
- **Sheets.** The lift sheet and the bug / reply note rise from the bottom and leave the page showing, dimmed. Drag the top down, tap the page, or press Escape to close.
- **Moving between pages.** Deeper pages slide in over the page before; the session rises as a sheet and drops away when you leave. A still copy of the old page (the ghost) carries the motion.
- **Motion rules.** Big things (pages, sheets) start fast, never pass their mark, and are still by about 0.37 s. Small things (the samara, a toast, *Rest done*, the dock) may pass it a little when they arrive. Nothing does on the way out. Nothing changes in one frame. No blur. Reduce Motion turns all of it off.
- **Bug button.** Top corner of every screen, where it never covers a number.

## What's in v1.0 (demo, Oct 1 2026)

- **Home**: greeting and five doors. **Strength** (Up next letter, *Start Strength*) opens the Strength page, never the session. **Daily Movement Phrase** opens the phrase page; *Done today* shows when he's marked it (clears the next day). **Running + meditation** opens the awareness audio.
- **Strength page** (`#/strength`): what Home used to be — *Up next* (the session trained least recently; any can be opened), the other two sessions, and a camera line naming any lift Tanner has asked to see. Day screens' Back returns here.
- **Daily Movement Phrase** (`#/phrase`): the clip (`media/daily-phrase.mp4`, muted, labels burned in), one guidance line, *Done for today*. No bug button on this page.
- **Running + meditation** (`#/run`): *Attuning to Spaciousness While Moving* (`media/…m4a`, ends with a bell). Draggable scrub bar; lock-screen controls via Media Session; keeps playing while he moves around the app. Media is never precached; the service worker leaves `media/` to the network.
- **Floor lesson** (`#/lesson`, Home's fourth door, *Connecting Pelvis and Head · Floor Lesson · 22:44*): the supplied YouTube video (`uyz7yi_4Cqw`), embedded with a direct title link. Opening it pauses the running audio. No instructional copy is included.
- **Notes from Tanner** (`#/notes`, Home's second door): Tanner's notes on his lifts, written in `notes.js` (newest first). The Notes page shows the newest as *Latest* and every note as a row; each note has its own page (`#/notes/<id>`) with a main focus (or praise), numbered points in Tanner's words, optional images (`images/`) and video links, and *Reply to Tanner*, which uses the bug-note sheet worded as a reply and arrives as "Reply · Notes · <lift>". A note he hasn't opened carries a coral dot (read state is stored on the phone by note id). To add notes: put a new entry at the top of `COACH_NOTES` with a new id, then ship.
- **Sessions A / B / C**: provisional plan, working sets only, in order, with pairings grouped on one mat and their own rests (B finish 1:00, C main 1:15, C finish 1:00). Pull-ups unpaired 3:00, main lifts 3:00, unpaired accessories 1:30. Accessories carry *cut first / cut next*.
- **Logging**: per exercise, load (lb), reps and RIR (default 2) in the lift's sheet. Each tap of the ring (or the sheet's *Log set*) banks one set with those three numbers, so every working set is recorded. The warm-up is its own row and is never counted. Finish records each exercise as done, partial (n of m sets) or skipped.
- **Video requests**: a request belongs to the lift. A camera sits on that lift's row wherever it comes up next, and the lift's sheet has a *Film this set for Tanner* row. The chip opens the framing reference (credited), records with the phone camera or picks an existing clip, then plays it back with draggable trim marks and load, reps, rest and reps-left fields. Retake keeps the current draft until a new clip arrives, and cancelling a retake changes nothing. Send keeps the clip on the phone (IndexedDB) and uploads it to Tanner's Google Drive (`upload.js`, `apps-script/`): 8 MB resumable chunks straight to Drive, resuming after dropped connections, a locked phone or a closed app. The request only counts as received once Drive has every byte and the script has checked the size; then the phone copy is freed.
- **Bug button**: a small button in the top corner of every screen (not the phrase page) opens a note that goes to Tanner's inbox (the same FormSubmit box as Joe's app) with the screen, the open session and any recent script errors attached. Offline, notes wait on the phone and send on reconnect or next launch.
- **Program changes ship in code**: edit `seed.js` and bump `specVersion`. The app swaps in the new program on next launch, and logs are untouched. There is no in-app program editor.

## Not built yet

- **Sync backend**: workout logs reaching Tanner automatically, remembered email-code sign-in. (Videos already go to Drive; bug notes to his inbox.)
- **Messages**: a two-way thread ("Send me a message"), unread dot on both sides, no email notifications.
- **Coach view**: Damiano's logs, messages and clips, clip download, and requesting a new recording.
- **Progress tracker**: Tanner still needs to design and build it. History is saved in every session record (`setLog`, `status`, `rir`) so the tracker has data from day one.
- **Week calendar**: hidden until its design is production-ready.
- **Running**: beyond the awareness audio, still to be defined.
- **Resources**: hidden until there's something in it.
- The framing images are hotlinked from their sources and should move into `images/` once copied over.

## Develop

```
python3 -m http.server 8080
```

## Ship

Push to `main`; GitHub Pages serves the root. Bump `CACHE` in `sw.js` and `APP_VERSION` in `app.js` when shipping so installed phones pick up the new version. Storage key `damiano-state-v1` and cache prefix `damiano-` keep it apart from the other apps on teleokinetic.github.io.

Version 1.8.0 migrates the old 120-second Normal rest setting to 180 seconds once. Other saved settings, sessions, active work, custom program fields, and shorter pair/accessory rests stay intact. The `dm-1.0` program upgrades only its existing two-minute cues and version; it is not replaced wholesale. Later user changes to Normal rest are preserved.

Run the migration regression checks with `node --test tests/rest-migration.test.cjs`.
