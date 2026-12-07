# Square (squareup.com/us/en) Clone

Self-contained local clone of `https://squareup.com/us/en`.

## Features & Assets Included
- Complete SvelteKit SSR application & hydrated module graph (`cdn-pw/`).
- All Square custom fonts (`Square Sans Text`, `Square Sans Display`, `Cash Sans`, `Cash Sans Mono`, `Exact Block`).
- Contentful images & responsive variants (`ctf-images/` indexed by `ctf-map.json` & `ctf-base-map.json`), Rive `.riv` animations (`ctf-assets/`) + `rive.wasm` (`cdn-campaign/`), and streaming `.mp4`/`.webm` hero/feature videos (`cdn-videos/` with HTTP 206 Range support).
- Zero console errors and clean local API stubs in `server.js`.

## Running
```bash
node server.js
```
Open:
- [http://localhost:3008/us/en](http://localhost:3008/us/en)
- [http://127.0.0.1:3008/us/en](http://127.0.0.1:3008/us/en)
