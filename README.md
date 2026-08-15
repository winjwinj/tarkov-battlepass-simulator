# Tarkov Battlepass Simulator

A Svelte app for planning Escape from Tarkov battlepass reward claims and tracking the resulting
document costs. It can generate the lowest-cost route that unlocks every page and store multiple
named simulation states in the browser.

Live site: https://winjwinj.github.io/tarkov-battlepass-simulator/

## Run locally

```sh
npm install
npm run dev
```

Reward names, page unlock requirements, and document costs are stored in
`src/lib/battlepass.ts`. The included data matches the supplied Season 1 screenshots. Document
type combinations can differ between players.
