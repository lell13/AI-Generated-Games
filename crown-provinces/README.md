# C&C Europe 1444

## Crown & Conquest · First regional edition · v0.2

A compact, original grand-strategy sandbox inspired by the strategic structure of **Europa Universalis III: Divine Wind**. This is an independent browser prototype, not a recreation of Paradox's game or an affiliated product.

**November 1444 → November 1644 · 150 provinces · 61 playable states · one offline HTML file.**

Part of **Crown & Conquest**, a series planned around different regions and historical periods. This is the first playable edition.

### Play

Download `C&C Europe 1444.html` from the repository root and open it in a modern browser. There are no accounts, runtime downloads, paid APIs or token costs.

The campaign begins paused. Standard speed advances one month every 600 milliseconds: 24 minutes of unpaused simulation, leaving roughly six minutes for decisions in a 30-minute session. Pausing, event decisions, browser throttling and device performance can lengthen this; it is a pacing target, not a fixed timer.

Start with France for a larger treasury, Portugal for a commercial focus, or Byzantium for a vulnerable restoration scenario. Open **Objectives** to see your ambitions.

### First campaign

1. Inspect Economy. Monthly income is divided between research and minting; January brings census taxes. Minting raises inflation and reduces research.
2. Select an army, then a province, and choose **March here**. Scroll to zoom; drag to pan. Space pauses time; **+1 month** advances one step.
3. Fabricate a claim on an adjacent foreign province before declaring war, or use an existing core. A claim avoids the stability penalty of an unjustified war.
4. Defeat the defending army and remain to besiege the fort. Stripes mean occupation, **not ownership**.
5. Open the enemy court and negotiate. At least 25 war score and occupation are required to demand a province. A treaty transfers one province and begins a five-year truce.
6. Keep maintenance, manpower and supply in mind. Armies can merge in the same province, up to 30,000 men. Stacking armies still shares a supply limit.
7. Build workshops, invest in stability, adjust domestic policy, establish merchants and complete ambitions between wars.

### Implemented systems

- Independent AI states with recruitment, diplomatic restrictions, routing, war declarations and peace settlements.
- Monthly movement, morale, terrain modifiers, retreats, reinforcement, stack supply and attrition.
- Sieges, occupation, war score, territorial demands, tribute, surrender, peace demands and truces.
- Annual taxation, monthly production and trade income, minting, research allocation, inflation, maintenance, loans and bankruptcy.
- Three research areas, centralisation, national ideas, merchant placements, fort upgrades and workshops.
- National and general ambitions with one-time rewards; a ledger and campaign chronicle.
- Historical decision prompts. They alter incentives and resources, never automatically transfer a city or erase a player's conquests.
- Political, terrain, religion and wealth map modes; a high-detail coastline, keyboard-selectable provinces and responsive panels.
- Browser-local save/load and annual autosave. Saves are local to the browser/origin, not cloud-synchronised. A new campaign replaces this prototype's single save slot.

### Scope and deliberate simplifications

The first edition covers Europe, northern Africa, Anatolia, the Levant and part of the Caucasus. **America is not playable yet.** Overseas opportunities are a commercial abstraction. There are no fleets, naval battles, colonial provinces, multiplayer, dynastic inheritance or full Holy Roman Empire system. Alliances currently provide mutual military access, not automatic entry into an ally's wars.

Province borders are stylised geographic cells, not researched historical polygons. Some small states and political relationships are aggregated. A correct coastline does not make the 1444 scenario historically exact. Troop counts and tax values are balancing parameters, not archival estimates. Religions are modelled at country level. Integration reduces over time; there is no separate rebel faction simulation.

Named sea crossings abstract transport. They do not imply a land border. Geographic masks prevent Tangier from extending into Iberia and keep Constantinople entirely on the European side of the Bosporus. Asian districts belong to Bursa in this scenario, regardless of who later conquers either province.

This version is mechanically testable and playable, but long-term balance still needs human playtesting. It does not claim EU3's breadth or fidelity.

### Build and test

Requires Node.js; no npm install is needed. From the repository root:

```sh
node crown-provinces/tools/build.cjs
node crown-provinces/tools/test.cjs
node crown-provinces/tools/test-map.cjs
```

The build uses the bundled Natural Earth land geometry, generates geographic cells and adjacency, and bundles HTML, CSS and JavaScript into the standalone game. Rebuild after editing any source file. `index.html` is the unbundled source, not the preferred download.

| File | Purpose |
| --- | --- |
| `data.js` | Countries and the approximate 1444 scenario |
| `engine.js` | Seeded, DOM-independent simulation |
| `ui.js` | Interface, map interaction and browser storage |
| `style.css` | Original atlas-style interface |
| `tools/build.cjs` | Geography and standalone build |
| `tools/test.cjs` | Simulation and command regression tests |
| `tools/test-map.cjs` | Gibraltar and Bosporus boundary regressions |

See [SOURCES.md](SOURCES.md) for references and [VERIFICATION.md](VERIFICATION.md) for checks and remaining limitations.
