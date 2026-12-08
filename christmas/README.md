# Christmas UI Overlay

All Christmas UI updates, assets, icons, and images live inside this single root folder (`christmas/`).

## Structure
- `src/assets/` — Shared Christmas configuration and theme data
- `src/icons/` — Christmas SVG icons (e.g. `snowflake.svg`)
- `src/images/` — Christmas SVG illustrations (e.g. `pine-garland.svg`, `red-bauble.svg`, `church-hill.svg`, `nativity-manger.svg`)
- `src/components/` — Christmas component overrides (e.g. `Preloader.jsx`, `Preloader.module.css`, `ChristmasElements.jsx`)

## How the Overlay Works
`frontend/scripts/sync-christmas.mjs` runs automatically on `predev` and `prebuild` (before `npm run dev` and `npm run build`). When `christmas/` exists, it syncs `christmas/src` into `frontend/.christmas/src` and points `frontend/app/layout.js` to the Christmas `Preloader`, while preserving all original files in `frontend/components/`.

## Reverting After Christmas
Delete this `christmas/` folder manually. On the next `npm run dev` or `npm run build`, the sync script detects that `christmas/` is gone and automatically switches back to the original `frontend/components/Preloader.jsx`.
