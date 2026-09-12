# Local verification — 12 September 2026

## Automated checks

`node tools/test.cjs` (run inside this folder): **13 passing tests**.

- All 150 provinces have valid, symmetric adjacency; all 61 states can start a campaign.
- Failed purchases leave state unchanged; invalid budget input is rejected.
- Monthly movement precedes siege; occupation preserves ownership; a treaty transfers ownership; the resulting truce blocks a new declaration.
- Recruitment completes after three months; merging preserves total strength.
- Save round-trip and continued seeded simulation produce identical state.
- Zero-cash historical event choices do not deadlock the campaign.
- Objective rewards cannot be claimed twice; war exhaustion reduces monthly income and annual taxes.
- Five automated passive campaigns (France/1444, Ottomans/42, Portugal/7, Byzantium/1444, Mamluks/99) reached November 1644 with finite state and valid ownership, armies and wars. Tests also support an earlier defeat ending.

`node tools/test-map.cjs`: **seven passing location checks**. Tarifa, Algeciras and Cadiz resolve to Castilian Andalusia; Tangier resolves to Morocco; European Constantinople resolves to Byzantium; Uskudar and Kadikoy resolve to Ottoman Bursa. No province polygon is empty.

## Browser checks

- Standalone HTML loads without runtime dependencies.
- France, Morocco and Byzantium starts checked in the browser.
- Real coastline and both corrected straits inspected visually.
- Research focus, merchant purchase, monthly advance, save and load tested through the interface.
- Objective descriptions checked in the interface.
- Claim fabrication, war confirmation, army selection and a monthly march into battle tested through the interface, then the clean saved campaign restored.
- At a 375-pixel viewport, main panel and map widths match the body width after correcting a minimum-width overflow. Desktop and strait views were visually inspected; no full mobile campaign was played.
- No JavaScript console errors observed during these checks.

These are functional regression tests, not evidence that every country is balanced or that a human campaign always lasts 30 minutes. Combat tactics, historical detail, small-screen usability and long-term AI behaviour need continued human playtesting.

## Delivery state

The local base was reviewed and approved by Luis for GitHub on 12 September 2026. It is now named **C&C Europe 1444**, the first edition of **Crown & Conquest**. Naming changes preserve the browser save key. No separate website deployment is included. The prior v0.1 files remain preserved locally.
