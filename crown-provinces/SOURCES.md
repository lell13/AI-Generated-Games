# Sources and provenance

Consulted on 12 September 2026.

## Design references

- [EU3 Wiki — War](https://eu3.paradoxwikis.com/War): conceptual reference for war declarations, battle versus occupation, war score and negotiated settlements.
- [EU3 Wiki — Economy](https://eu3.paradoxwikis.com/Economy): conceptual reference for annual taxes, monthly income, treasury allocation, research and inflation.
- [EU3 Wiki — Reference](https://eu3.paradoxwikis.com/Reference): navigation and terminology.

The code, interface and event prose are original. This project does not bundle the game's map, graphics, flags, sounds, localisation or proprietary data. Its formulas and reduced systems are adaptations, not claims about the exact EU3 rules.

## Coastlines

- Dataset: Natural Earth, 1:50m land, `ne_50m_land.geojson`.
- [Source file](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson).
- [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/): the map data is public domain.
- Bundled as `tools/land-50m.geojson`. The earlier 1:110m source is retained locally as `tools/land.geojson` but is not used by the current build.
- The build projects and clips the coastline to the playable region. Geographic masks partition opposite shores; provinces are generated around named settlement coordinates. No modern national-border dataset is used as the 1444 political map.

## Historical accuracy

Country names, selected capitals and event dates provide a historical frame. The province mesh, ownership simplifications, military strengths, dynastic labels and economic values have not undergone a complete scholarly scenario audit. Corrections should include the location, proposed change and a source. Geography regressions should be accompanied by a test point in `tools/test-map.cjs`.
