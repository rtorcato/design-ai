import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type * as Preset from '@docusaurus/preset-classic'
import type { Config } from '@docusaurus/types'
import { GITHUB_PROFILE, footerCopyright, projectFamilyItems } from '@rtorcato/shared-docs'
import { themes as prismThemes } from 'prism-react-renderer'

const REPO = 'https://github.com/rtorcato/design-ai'
const HALLMARK = join(__dirname, '../../skills/hallmark/references')

// The counts on the landing page and the skill page come from the skill itself,
// so they move when the vendored skill is re-synced.
const themes: Array<{ genre: string }> = JSON.parse(
	readFileSync(join(HALLMARK, 'themes/index.json'), 'utf8')
).themes
const hallmarkCounts = {
	themes: themes.length,
	genres: new Set(themes.map((t) => t.genre)).size,
	layouts: readdirSync(join(HALLMARK, 'macrostructures')).filter((f) => f.endsWith('.md')).length,
}

// The skills grid on the landing page is built from skills/*/SKILL.md, so it can't
// fall behind the repo. Bundled upstream skills are shown under Companions instead.
const BUNDLED = new Set(['hallmark', 'frontend-design'])
const SKILLS_DIR = join(__dirname, '../../skills')

function frontmatter(text: string): Record<string, string> {
	const m = text.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/)
	const out: Record<string, string> = {}
	for (const line of (m?.[1] ?? '').split(/\r?\n/)) {
		const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
		if (kv) out[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, '$2')
	}
	return out
}

/** First sentence of a description, for the card body. */
function firstSentence(text: string): string {
	const m = text.match(/^.*?[.!?](?=\s|$)/)
	const sentence = (m ? m[0] : text).trim()
	// A long first sentence with a colon: keep the part before it.
	return sentence.length > 110 && sentence.includes(':') ? `${sentence.split(':')[0]}.` : sentence
}

// Pipeline order first, anything new after it alphabetically.
const ORDER = ['image', 'comfyui', 'draw-things', 'mockup-capture', 'web-assets', 'stitch']
const rank = (n: string): number => (ORDER.includes(n) ? ORDER.indexOf(n) : ORDER.length)

// `status` is optional frontmatter: `in-review` while the skill's PR is open.
const ownSkills = readdirSync(SKILLS_DIR, { withFileTypes: true })
	.filter((d) => d.isDirectory() && !BUNDLED.has(d.name))
	.filter((d) => existsSync(join(SKILLS_DIR, d.name, 'SKILL.md')))
	.map((d) => {
		const fm = frontmatter(readFileSync(join(SKILLS_DIR, d.name, 'SKILL.md'), 'utf8'))
		return {
			name: d.name,
			summary: firstSentence(fm.description ?? ''),
			requires: fm.requires ?? '',
			status: fm.status === 'in-review' ? 'In review' : 'Shipped',
		}
	})
	.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))

// The eight pinned upstream sources shown in the companion install box.
const companionSources: string[] = JSON.parse(
	readFileSync(join(__dirname, '../../companions.json'), 'utf8')
).companions.map((c: { source: string }) => c.source)

const config: Config = {
	title: 'design-ai',
	tagline: 'Pages, motion and images, designed by your agent.',
	favicon: 'img/favicon.svg',

	url: 'https://docs.torcato.dev',
	baseUrl: '/design-ai/',

	organizationName: 'rtorcato',
	projectName: 'design-ai',

	customFields: { hallmarkCounts, ownSkills, companionSources },

	onBrokenLinks: 'warn',

	markdown: {
		format: 'detect',
		hooks: {
			onBrokenMarkdownLinks: 'warn',
		},
	},

	i18n: {
		defaultLocale: 'en',
		locales: ['en'],
	},

	presets: [
		[
			'classic',
			{
				docs: {
					sidebarPath: './sidebars.ts',
					routeBasePath: '/docs',
					editUrl: `${REPO}/edit/main/apps/docs/`,
				},
				blog: false,
				theme: {
					customCss: './src/css/custom.css',
				},
			} satisfies Preset.Options,
		],
	],

	plugins: [
		'@rtorcato/shared-docs/docusaurus',
		[
			'@easyops-cn/docusaurus-search-local',
			{
				hashed: true,
				indexDocs: true,
				indexBlog: false,
				docsRouteBasePath: '/docs',
				highlightSearchTermsOnTargetPage: true,
				searchBarShortcutHint: false,
			},
		],
	],

	themeConfig: {
		colorMode: {
			defaultMode: 'dark',
			respectPrefersColorScheme: true,
		},
		image: 'img/social-card.png',
		// No npm link: design-ai isn't on npm (swift-common's site does the same).
		navbar: {
			title: 'design-ai',
			logo: {
				alt: 'design-ai',
				src: 'img/logo.svg',
				srcDark: 'img/logo-dark.svg',
				width: 26,
				height: 26,
			},
			items: [
				{ to: '/docs', position: 'left', label: 'Docs', activeBaseRegex: '^/design-ai/docs/?$' },
				{ to: '/docs/skills/hallmark', position: 'left', label: 'Skills' },
				{
					type: 'dropdown',
					label: 'Projects',
					position: 'left',
					items: [...projectFamilyItems(), { label: 'All on GitHub →', href: GITHUB_PROFILE }],
				},
				{ href: REPO, label: 'GitHub', position: 'right' },
			],
		},
		footer: {
			style: 'dark',
			links: [
				{
					title: 'Documentation',
					items: [
						{ label: 'Getting started', to: '/docs' },
						{ label: 'Install', to: '/docs/install' },
						{ label: 'CLI', to: '/docs/cli' },
						{ label: 'Review', to: '/docs/guides/review-page' },
						{ label: 'hallmark', to: '/docs/skills/hallmark' },
						{ label: 'Adding a skill', to: '/docs/guides/adding-a-skill' },
					],
				},
				{
					title: 'Resources',
					items: [
						{ label: 'GitHub', href: REPO },
						{ label: 'Changelog', href: `${REPO}/blob/main/CHANGELOG.md` },
						{ label: 'hallmark upstream', href: 'https://github.com/nutlope/hallmark' },
					],
				},
				{ title: 'Projects', items: projectFamilyItems() },
				{
					title: 'Community',
					items: [
						{ label: '@rtorcato', href: GITHUB_PROFILE },
						{ label: 'Issues', href: `${REPO}/issues` },
						{ label: 'License (MIT)', href: `${REPO}/blob/main/LICENSE` },
					],
				},
			],
			copyright: footerCopyright(),
		},
		// `theme` is the LIGHT-mode Prism theme and `darkTheme` the dark one; the
		// shared stylesheet assumes this pairing.
		prism: {
			theme: prismThemes.vsLight,
			darkTheme: prismThemes.vsDark,
			additionalLanguages: ['bash', 'json'],
		},
	} satisfies Preset.ThemeConfig,
}

export default config
