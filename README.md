# TAS Leaderboard + Editor (PolyModLoader mod)

A PolyModLoader mod for PolyTrack 0.6.3 that adds:

- **Show TAS** next to "Only verified" on the leaderboard screen: lists runs from a community TAS leaderboard and replays a clicked run in the real game.
- **E** (rebindable): a TAS editor panel for custom tracks. Press E again and the game runs your edited inputs as a ghost.
- It **never uploads**: there is no submit code in the mod.

## Install

In PolyModLoader's Mods screen click add and paste the import link, then load and apply:

    https://cdn.polymodloader.com/gh/harryli1371/tas-leaderboard-editor/main/

**This is the only official copy of the link; do not install copies from elsewhere.**

## What it contacts

- The leaderboard server `taslb.jadestone.dev` (only the read-only `leaderboard` and `recordings` requests, only while Show TAS is on).
- The editor page `harryli1371.github.io`, shown in a sandboxed frame.
- Nothing else. The mod has no upload code, so nothing is ever sent to any server.
