import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

// Skills not built yet show as "Planned" rows. No dates: the roadmap is the list.
const planned = (label: string): { type: 'html'; value: string; defaultStyle: true } => ({
	type: 'html',
	defaultStyle: true,
	value: `<span class="jt-planned-row">${label}<span class="jt-planned-badge">Planned</span></span>`,
})

const sidebars: SidebarsConfig = {
	docs: [
		'intro',
		'install',
		{
			type: 'category',
			label: 'Skills',
			collapsible: false,
			items: [
				'skills/hallmark',
				planned('UI design'),
				planned('Motion'),
				planned('ComfyUI'),
				planned('Draw Things'),
			],
		},
		{
			type: 'category',
			label: 'Guides',
			collapsible: false,
			items: ['guides/adding-a-skill', 'guides/vendoring-a-skill'],
		},
	],
}

export default sidebars
