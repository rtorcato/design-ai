# Draw Things

Scripts and presets for [Draw Things](https://drawthings.ai), the native macOS and iOS image generator.

- `scripts/`: Draw Things JavaScript scripts
- `presets/`: exported generation configurations
- HTTP API: Draw Things can serve a local API compatible with the Automatic1111 endpoints (`POST /sdapi/v1/txt2img`, default port 7860)

The Draw Things skill is in [`skills/draw-things/`](../skills/draw-things/SKILL.md) (so `npx skills add` finds it); it sends the presets here to the local API.
