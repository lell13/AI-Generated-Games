# Help make the next version better

Thanks for trying the games. Small, reproducible reports help most.

## Report a problem

Include the game and version, browser and device, steps to reproduce, expected behaviour and actual result. Screenshots help. For C&C Europe 1444, include the country, campaign seed and in-game date. Never include passwords or personal data.

## Suggest an improvement

Explain what changes for a player. Historical corrections should identify the province and include a source. Discuss larger systems in an issue before implementing them.

## Contribute code

Keep each pull request focused. Preserve existing games and avoid unnecessary dependencies, tracking, accounts or paid APIs.

For C&C Europe 1444, edit `crown-provinces/`, not just the generated HTML. Run from the repository root:

```sh
node crown-provinces/tools/build.cjs
node crown-provinces/tools/test.cjs
node crown-provinces/tools/test-map.cjs
```

Include the rebuilt HTML and relevant regression tests. Check the result in a browser and explain what you verified.

## Assets and reuse

Share only assets you are authorised to contribute. Do not copy commercial game graphics, audio, maps or code. The existing `LICENSE.md` does not specify a standard software licence; do not assume MIT or another licence applies. Licensing can be clarified separately with the owner.
