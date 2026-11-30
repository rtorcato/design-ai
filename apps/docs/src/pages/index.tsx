import Link from '@docusaurus/Link'
import useBaseUrl from '@docusaurus/useBaseUrl'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import CommandBlock from '@rtorcato/shared-docs/components/CommandBlock'
import Siblings from '@rtorcato/shared-docs/components/Siblings'
import Layout from '@theme/Layout'
import ThemedImage from '@theme/ThemedImage'
import type { ReactElement, ReactNode } from 'react'
import { themePreview } from '../components/hallmark'
import styles from './index.module.css'

// Five real previews shipped with the skill, one per look.
const STRIP = ['atelier', 'broadside', 'darkroom', 'bloom', 'blueprint']

const GENRES = ['editorial', 'modern-minimal', 'atmospheric', 'playful']

const PLANNED = [
	{ title: 'UI design', desc: 'App screens, components and states' },
	{ title: 'Motion', desc: 'Transitions and micro-interactions' },
	{ title: 'ComfyUI', desc: 'Image workflows on your own GPU' },
	{ title: 'Draw Things', desc: 'Local image generation on a Mac' },
]

/** Lucide-style 18px stroke icon. */
const Icon = ({ children }: { children: ReactNode }): ReactElement => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.7"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		{children}
	</svg>
)

// Each claim is in skills/hallmark/SKILL.md (the intro, Step 1, the Floor, PROVENANCE.txt).
const PILLARS = [
	{
		title: 'Designed, not generated',
		icon: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
		body: 'A dealt direction and a hard floor against the defaults models fall into.',
	},
	{
		title: 'Asks once',
		icon: <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
		body: 'One round of questions, then it builds. Say "go ahead" and it infers the rest.',
	},
	{
		title: 'Never invents facts',
		icon: (
			<>
				<path d="M12 3 4 6v6c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V6z" />
				<path d="m9 12 2 2 4-4" />
			</>
		),
		body: 'No made-up numbers, quotes or logos. A missing photo is a marked stand-in.',
	},
	{
		title: 'Credited upstream',
		icon: (
			<>
				<path d="M12 3v12" />
				<path d="m7 10 5 5 5-5" />
				<path d="M5 21h14" />
			</>
		),
		body: 'Vendored skills keep their licence and a PROVENANCE.txt.',
	},
]

export default function Home(): ReactElement {
	const { siteConfig } = useDocusaurusContext()
	const counts = siteConfig.customFields?.hallmarkCounts as {
		themes: number
		genres: number
		layouts: number
	}
	const mark = { light: useBaseUrl('/img/logo.svg'), dark: useBaseUrl('/img/logo-dark.svg') }
	return (
		<Layout title="design-ai" description="Pages, motion and images, designed by your agent.">
			<header className={styles.hero}>
				<div className={styles.glow} aria-hidden="true" />
				<div className={styles.heroInner}>
					<ThemedImage className={styles.mark} alt="" sources={mark} />
					<h1 className={styles.wordmark}>
						design-<span>ai</span>
					</h1>
					<p className={styles.tagline}>Pages, motion and images, designed by your agent.</p>
					<p className={styles.tagline2}>
						Agent skills for Claude and any agent that reads SKILL.md.
					</p>
					<figure className={styles.preview}>
						<div className={styles.bar}>
							<span>hallmark themes</span>
							<span>
								{STRIP.length} of {counts.themes} themes
							</span>
						</div>
						<div className={styles.strip}>
							{STRIP.map((slug) => (
								<figure key={slug} className={styles.stripItem}>
									<img
										src={themePreview(slug)}
										width={960}
										height={1208}
										alt={`The ${slug} theme, a preview page`}
									/>
									<figcaption>{slug}</figcaption>
								</figure>
							))}
						</div>
					</figure>
					<div className={styles.actions}>
						<div className={styles.buttons}>
							<Link className="button button--primary button--lg" to="/docs">
								Get started →
							</Link>
							<Link
								className="button button--secondary button--outline button--lg"
								to="/docs/skills/hallmark"
							>
								Browse skills
							</Link>
						</div>
						<CommandBlock commands={['npx skills add rtorcato/design-ai']} />
						<p className={styles.hint}>
							Works with Claude Code and any agent the skills CLI supports.
						</p>
					</div>
				</div>
			</header>

			<main>
				<section className={styles.section}>
					<div className={styles.head}>
						<div>
							<h2 className={styles.h2}>Skills</h2>
							<p className={styles.sub}>
								One skill today, more on the way. Each one is a folder you can copy on its own.
							</p>
						</div>
						<Link className={styles.link} to="/docs/skills/hallmark">
							All skills →
						</Link>
					</div>
					<div className={styles.skills}>
						<div className={styles.big}>
							<h3 className={styles.bigTitle}>
								hallmark <span className={styles.tag}>Available</span>
							</h3>
							<p className={styles.cardBody}>
								Designs websites and pages that look designed, not generated. It asks four questions
								once, picks a direction, then builds and checks its own work.
							</p>
							<div className={styles.counts}>
								<div className={styles.count}>
									<strong>{counts.genres}</strong>
									<span>genres</span>
								</div>
								<div className={styles.count}>
									<strong>{counts.themes}</strong>
									<span>themes</span>
								</div>
								<div className={styles.count}>
									<strong>{counts.layouts}</strong>
									<span>page layouts</span>
								</div>
							</div>
							<div className={styles.chips}>
								{GENRES.map((g) => (
									<span key={g} className={styles.chip}>
										{g}
									</span>
								))}
							</div>
							<Link className={styles.cardLink} to="/docs/skills/hallmark">
								Read the skill →
							</Link>
						</div>
						<div className={styles.planned}>
							{PLANNED.map((p) => (
								<div key={p.title} className={styles.row}>
									<div>
										<strong>{p.title}</strong>
										<span>{p.desc}</span>
									</div>
									<span className={styles.badge}>Planned</span>
								</div>
							))}
						</div>
					</div>
				</section>

				<section className={styles.section}>
					<div className={styles.head}>
						<div>
							<h2 className={styles.h2}>Install</h2>
							<p className={styles.sub}>Add every skill at once, or copy just the one you want.</p>
						</div>
					</div>
					<div className={styles.aiStack}>
						<div className={styles.aiCard}>
							<h3 className={styles.cardTitle}>Any coding agent</h3>
							<p className={styles.cardBody}>
								Pull the skills into any tool the skills CLI supports.
							</p>
							<CommandBlock commands={['npx skills add rtorcato/design-ai']} />
						</div>
						<div className={styles.aiCard}>
							<h3 className={styles.cardTitle}>Claude Code, one skill</h3>
							<p className={styles.cardBody}>
								Copy a folder from <code>skills/</code> into your skills directory.
							</p>
							<CommandBlock commands={['cp -R skills/hallmark ~/.claude/skills/']} />
						</div>
					</div>
				</section>

				<section className={styles.section}>
					<div className={styles.pillars}>
						{PILLARS.map((p) => (
							<div key={p.title} className={styles.pillar}>
								<div className={styles.pillarIcon}>
									<Icon>{p.icon}</Icon>
								</div>
								<h3 className={styles.cardTitle}>{p.title}</h3>
								<p className={styles.cardBody}>{p.body}</p>
							</div>
						))}
					</div>
				</section>
			</main>
			<Siblings self="@rtorcato/design-ai" />
		</Layout>
	)
}
