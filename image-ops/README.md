# image-ops

Local command-line tools for changing images that already exist: resize, convert, compress, remove backgrounds, upscale and vectorize. The agent skill is [`skills/image-ops`](../skills/image-ops/SKILL.md).

```sh
brew install imagemagick vips oxipng pngquant svgo uv
uv tool install "rembg[cpu,cli]"
cargo install vtracer-cli        # needs Rust: brew install rust
```

Upscaling uses SeedVR2 through [mflux](../mflux/).

Put reusable batch scripts here (for example `scripts/responsive-set.sh`) as they come up.
