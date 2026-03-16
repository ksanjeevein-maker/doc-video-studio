# Doc Video Studio

Local-first front end for shaping documentary-style video briefs and turning them into:

- a Codex / Remotion build prompt
- a `props.json` payload
- a simple local render runbook
- a laptop readiness verdict

It now defaults to a `720p Performance` preset, which is the safest starting point for the current laptop.

## What it can do

- build a documentary brief with scenes, pacing, and render constraints
- generate a Codex / Remotion prompt from that brief
- export a `props.json` payload for a Remotion composition
- save the full project as a reusable JSON snapshot
- import an earlier project snapshot and continue editing
- duplicate a scene when you want to branch a beat instead of rewriting it
- switch between dedicated `Brief`, `Preview`, `Outputs`, and `Machine` workspaces
- play a compressed storyboard preview so you can check scene rhythm before rendering

## Why this exists

This project is the control panel for a workflow like:

1. write the documentary brief
2. generate the agent prompt
3. paste it into Codex inside a Remotion project
4. render locally with FFmpeg

It does **not** require an API to work. APIs are optional for extras like TTS, cloud render, or auto-generated scripts.

## Run it

Because it is a static front end, you can open `index.html` directly, or run a tiny local server:

```powershell
cd C:\Users\SANJEEV K\OneDrive\Documents\Playground\doc-video-studio
python -m http.server 4173
```

Then open:

```text
http://localhost:4173
```

## Suggested next step

Pair this app with a separate Remotion project created via:

```powershell
npx create-video@latest
```

Then paste the generated prompt into Codex in that project folder.

## Save and reload projects

Use the top-right controls in the brief panel:

- `Export project` downloads the full working state as JSON
- `Import project` restores a previously exported project file
- `Reset demo` returns to the built-in sample documentary brief

This makes the app much easier to use as a real planning tool instead of a one-tab scratchpad.
