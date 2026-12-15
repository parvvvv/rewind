# Rewind
 
[Live demo](https://rewind-bug-replay.stormyquince32.chatgpt.site/) · [Build notes](https://rewind-bug-replay.stormyquince32.chatgpt.site/guide.html) · [Practice cart](https://rewind-bug-replay.stormyquince32.chatgpt.site/cart.html)

A browser-based rolling video bug recorder for QA and support. See guide.html for the build note and demo.

Run `python3 -m http.server 8000` here and open http://localhost:8000 in desktop Chrome. Deploy these static files over HTTPS for remote capture. No packages, keys, environment variables or runtime prompts. Generate the downloadable bundle with `zip rewind-source.zip index.html app.js guide.html cart.html README.md test.cjs`.

## Code tour
- index.html has layout and controls. cart.html deliberately calculates checkout using one unit.
- app.js: grab draws a shared video frame. pushFrame drops anything older than 20 seconds and limits the array to 100 frames. Adjust both bounds to extend retention. Sampling target is 200 ms.
- freeze stops the tracks. render uses a version counter to ignore stale image decodes. Playback uses timestamp differences to handle uneven capture.
- save embeds only generated JPEG data, frame times and escaped notes into a standalone HTML viewer. Only open HTML reports from trusted senders. No redaction. Reset or reload discards the in-memory session.
- Run node test.cjs for simulated capture and offline export checks. Also try the manual steps in guide.html. Browser permissions, background throttling and actual pixel quality need device testing.
- For 1,000 testers assets can stay static. Each client pays its own encoding cost. If shared hosting is added, start with access control, expiration and storage limits.

## AI assistance
ChatGPT and Codex helped with the design, implementation, documentation and QA. Development brief summarized: build a local rolling replay, mark the moment a bug appears, and export a report that works without a server. No model or AI config ships in the application.
