import type { ReactElement } from 'react'
import styles from './hallmark.module.css'
// Real theme previews and the theme index, straight from the vendored skill, so
// the site always shows what the skill ships. Nothing here is generated.
import themeIndex from '../../../../skills/hallmark/references/themes/index.json'

type Theme = { name: string; slug: string; genre: string }
export const THEMES: Theme[] = themeIndex.themes

// webpack's require.context; not in the site's TS types.
const webpackRequire = require as unknown as {
	context(dir: string, deep: boolean, filter: RegExp): (id: string) => unknown
}
const previews = webpackRequire.context(
	'../../../../skills/hallmark/references/themes',
	false,
	/\.jpg$/
)

/** URL of a theme's preview image. */
export function themePreview(slug: string): string {
	const mod: unknown = previews(`./${slug}.jpg`)
	return typeof mod === 'string' ? mod : (mod as { default: string }).default
}

/** One theme preview, cropped to the top of the page it shows. */
export function ThemeThumb({ slug, name }: { slug: string; name?: string }): ReactElement {
	const theme = THEMES.find((t) => t.slug === slug)
	const label = name ?? theme?.name.toLowerCase() ?? slug
	return (
		<figure className={styles.thumb}>
			<img
				src={themePreview(slug)}
				width={960}
				height={1208}
				loading="lazy"
				alt={`The ${label} theme, a preview page`}
			/>
			<figcaption>{label}</figcaption>
		</figure>
	)
}

// Which prompts land in which genre: SKILL.md, Step 1 ("Genre, silently").
const GENRES = [
	{
		genre: 'editorial',
		slug: 'atelier',
		desc: 'Most consumer and family pages',
	},
	{
		genre: 'modern-minimal',
		slug: 'blueprint',
		desc: 'SaaS, APIs, developer tools',
	},
	{
		genre: 'atmospheric',
		slug: 'darkroom',
		desc: 'AI, music, video, dark moods',
	},
	{
		genre: 'playful',
		slug: 'piste',
		desc: 'Friendly, community, games',
	},
]

/** The four genres, each with a real theme from that genre. */
export function Genres(): ReactElement {
	return (
		<div className={styles.genres}>
			{GENRES.map((g) => (
				<figure key={g.genre} className={styles.genre}>
					<div className={styles.genreImg}>
						<img
							src={themePreview(g.slug)}
							width={960}
							height={1208}
							loading="lazy"
							alt={`The ${g.slug} theme, a ${g.genre} preview page`}
						/>
					</div>
					<figcaption>
						<strong>{g.genre}</strong>
						<span>{g.desc}</span>
					</figcaption>
				</figure>
			))}
		</div>
	)
}

/** Every theme the skill ships, grouped by genre. */
export function ThemeGallery(): ReactElement {
	return (
		<div className={styles.gallery}>
			{THEMES.map((t) => (
				<ThemeThumb key={t.slug} slug={t.slug} name={t.name.toLowerCase()} />
			))}
		</div>
	)
}
