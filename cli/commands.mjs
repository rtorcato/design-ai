// Subcommand map for the design-ai CLI: skill group -> subcommand -> script, relative to skills/.
// The CLI only forwards to these scripts. Each skill stays self-contained and keeps working
// without the CLI installed. Add a row here when a skill gains a script (cli.test.mjs enforces it).
export const GROUPS = {
	hallmark: {
		capture: 'hallmark/scripts/capture.mjs',
		imagegen: 'hallmark/scripts/imagegen.mjs',
		picture: 'hallmark/scripts/picture.mjs',
		refcheck: 'hallmark/scripts/refcheck.mjs',
		sloplint: 'hallmark/scripts/sloplint.mjs',
		'sloplint-render': 'hallmark/scripts/sloplint-render.mjs',
		theme: 'hallmark/scripts/theme.mjs',
	},
	image: {
		generate: 'image/scripts/generate.mjs',
		review: 'image/scripts/review.mjs',
	},
	comfyui: {
		run: 'comfyui/scripts/run.mjs',
	},
	'draw-things': {
		txt2img: 'draw-things/scripts/txt2img.mjs',
	},
	'mockup-capture': {
		capture: 'mockup-capture/scripts/capture.mjs',
		share: 'mockup-capture/scripts/share.mjs',
	},
	'web-assets': {
		run: 'web-assets/scripts/web-assets.mjs',
	},
}
