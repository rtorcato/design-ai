# mflux

[mflux](https://github.com/mflux-community/mflux) (MIT) runs open image models natively on Apple Silicon through MLX: one CLI command per model, no server or GUI. The agent skill is [`skills/mflux`](../skills/mflux/SKILL.md).

```sh
brew install uv
uv tool install --upgrade mflux
uv tool list            # every mflux-* command this release ships
```

Written against mflux 0.24.0 (2026-11). Model commands are added and renamed between releases, so the skill tells the agent to read `uv tool list` rather than trusting a fixed list.

## Notes

- Weights download to `~/.cache/huggingface` on first use, several GB per model. Point `HF_HOME` or `MFLUX_MODELS_DIR` at an external drive to keep them off the boot disk.
- `-q 8` (or `-q 4` on 16 GB Macs) loads pre-quantized weights: smaller download, less memory.
- Weight licences vary by model. Check before using output commercially.

Put saved prompts and batch scripts here as they come up, for example `prompts/` and `scripts/`.
