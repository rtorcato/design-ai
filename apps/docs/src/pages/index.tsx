import Link from '@docusaurus/Link'
import useBaseUrl from '@docusaurus/useBaseUrl'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import CommandBlock from '@rtorcato/shared-docs/components/CommandBlock'
import Siblings from '@rtorcato/shared-docs/components/Siblings'
import Layout from '@theme/Layout'
import ThemedImage from '@theme/ThemedImage'
import type { ReactElement, ReactNode } from 'react'
import styles from './index.module.css'

const ICONS: Record<string, ReactNode> = {
	image: (
		<>
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<circle cx="9" cy="9" r="2" />
			<path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
		</>
	),
	comfyui: (
		<>
			<rect x="3" y="3" width="7" height="7" rx="1" />
			<rect x="14" y="14" width="7" height="7" rx="1" />
			<path d="M10 6.5h4a2 2 0 0 1 2 2V14" />
		</>
	),
	'draw-things': (
		<>
			<path d="M12 20h9" />
			<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
		</>
	),
	'mockup-capture': (
		<>
			<rect x="2" y="4" width="20" height="14" rx="2" />
			<path d="M8 21h8" />
		</>
	),
	'web-assets': (
		<>
			<path d="M12 3v12" />
			<path d="m7 10 5 5 5-5" />
			<path d="M5 21h14" />
		</>
	),
	stitch: (
		<>
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<path d="M3 9h18M9 21V9" />
		</>
	),
}

type OwnSkill = { name: string; summary: string; requires: string; status: string }

// Bundled upstream skills: the licence and source are in each skill's folder.
const BUNDLED = [
	{
		name: 'hallmark',
		by: 'nutlope',
		desc: 'Pages that look designed, not generated.',
		lic: 'MIT · PROVENANCE.txt',
		to: '/docs/skills/hallmark',
		href: 'https://github.com/nutlope/hallmark',
	},
	{
		name: 'frontend-design',
		by: 'Anthropic',
		desc: 'Distinctive, intentional visual direction for new UI.',
		lic: 'LICENSE.txt · PROVENANCE.txt',
		to: '/docs/skills/generated/frontend-design',
		href: 'https://github.com/anthropics/skills',
	},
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

export default function Home(): ReactElement {
	const { siteConfig } = useDocusaurusContext()
	const { ownSkills, companionSources } = siteConfig.customFields as {
		ownSkills: OwnSkill[]
		companionSources: string[]
	}
	const mark = { light: useBaseUrl('/img/logo.svg'), dark: useBaseUrl('/img/logo-dark.svg') }
	return (
		<Layout title="design-ai" description="From a brief to images, mockups and web-ready assets.">
			<header className={styles.hero}>
				<div className={styles.heroInner}>
					<ThemedImage className={styles.mark} alt="" sources={mark} />
					<h1 className={styles.wordmark}>
						design-<span>ai</span>
					</h1>
					<p className={styles.tagline}>From a brief to images, mockups and web-ready assets.</p>
					<p className={styles.tagline2}>
						Agent skills for Claude and any agent that reads SKILL.md.
					</p>
					<figure className={styles.pipe}>
						<div className={styles.bar}>
							<span>the design-ai pipeline</span>
							<span className={styles.mono}>4 steps · runs locally</span>
						</div>
						<ol className={styles.flow}>
							<li className={styles.step}>
								<span className={styles.n}>01 · brief</span>
								<b>Say what you need</b>
								<p>"A hero image for the pricing page, 16:9, calm."</p>
							</li>
							<li className={styles.arrow} aria-hidden="true">
								→
							</li>
							<li className={styles.step}>
								<span className={styles.n}>02 · generate</span>
								<b>
									<code>image</code>
								</b>
								<p>
									Picks the local backend that answers and keeps a JSON recipe next to every output.
								</p>
								<div className={styles.pills}>
									<span>ComfyUI</span>
									<span>Draw Things</span>
								</div>
							</li>
							<li className={styles.arrow} aria-hidden="true">
								→
							</li>
							<li className={styles.step}>
								<span className={styles.n}>03 · review</span>
								<b>
									<code>mockup-capture</code>
								</b>
								<p>Desktop light, dark and phone stills, plus an optional GIF and MP4.</p>
							</li>
							<li className={styles.arrow} aria-hidden="true">
								→
							</li>
							<li className={styles.step}>
								<span className={styles.n}>04 · ship</span>
								<b>
									<code>web-assets</code>
								</b>
								<p>AVIF and WebP widths, srcset, social card and icons.</p>
								<div className={styles.outs}>
									<span>.avif</span>
									<span>.webp</span>
									<span>og.png</span>
								</div>
							</li>
						</ol>
						<div className={styles.side}>
							Designing UI screens instead? <code>stitch</code> generates and manages them through
							the Stitch MCP tools.
						</div>
					</figure>
					<div className={styles.actions}>
						<div className={styles.buttons}>
							<Link className="button button--primary button--lg" to="/docs">
								Get started →
							</Link>
							<a className="button button--secondary button--outline button--lg" href="#skills">
								Browse skills
							</a>
						</div>
						<CommandBlock commands={['npx skills add rtorcato/design-ai']} />
						<p className={styles.hint}>
							Works with Claude Code and any agent the skills CLI supports.
						</p>
						<div className={styles.cli}>
							<div className={styles.cliLabel}>
								<span>or use the CLI</span>
							</div>
							<CommandBlock
								commands={['npm i -g github:rtorcato/design-ai', 'design-ai doctor']}
							/>
							<p className={styles.cliNote}>
								<code>doctor</code> checks Node, Playwright, Chrome and your image backends.{' '}
								<Link to="/docs/cli">CLI docs →</Link>
							</p>
						</div>
					</div>
				</div>
			</header>

			<main>
				<section id="skills" className={styles.section}>
					<div className={styles.head}>
						<div>
							<h2 className={styles.h2}>Our skills</h2>
							<p className={styles.sub}>
								{ownSkills.length} skills, each a folder you can copy on its own.
							</p>
						</div>
						<Link className={styles.link} to="/docs/install">
							Install →
						</Link>
					</div>
					<div className={styles.grid}>
						{ownSkills.map((s) => (
							<Link key={s.name} className={styles.card} to={`/docs/skills/generated/${s.name}`}>
								<div className={styles.top}>
									<span className={styles.name}>
										<span className={styles.ic}>
											<Icon>{ICONS[s.name] ?? ICONS.image}</Icon>
										</span>
										{s.name}
									</span>
									<span className={s.status === 'Shipped' ? styles.chip : styles.chipRev}>
										{s.status}
									</span>
								</div>
								<p>{s.summary}</p>
								<div className={styles.meta}>
									<span>{s.requires}</span>
									<span>Docs →</span>
								</div>
							</Link>
						))}
					</div>
				</section>

				<section id="companions" className={styles.section}>
					<div className={styles.head}>
						<div>
							<h2 className={styles.h2}>Companions</h2>
							<p className={styles.sub}>
								Good skills by other people. We credit them and link to the source; we don't rewrite
								them.
							</p>
						</div>
						<Link className={styles.link} to="/docs/companion-skills">
							Companion skills →
						</Link>
					</div>
					<div className={styles.comp}>
						{BUNDLED.map((b) => (
							<div key={b.name} className={styles.mini}>
								<span className={styles.lbl}>Bundled</span>
								<Link className={styles.miniName} to={b.to}>
									{b.name}
								</Link>
								<span className={styles.by}>by {b.by}</span>
								<p>{b.desc}</p>
								<span className={styles.lic}>{b.lic}</span>
								<a className={styles.lnk} href={b.href}>
									Upstream ↗
								</a>
							</div>
						))}
						<div className={styles.kit}>
							<h3>Install the companion set</h3>
							<p>
								{companionSources.length} upstream sources, each pinned to a commit in{' '}
								<code>companions.json</code>. Safe to re-run.
							</p>
							<CommandBlock commands={['node scripts/install-companions.mjs']} />
							<div className={styles.srcs}>
								{companionSources.map((s) => (
									<span key={s}>{s}</span>
								))}
							</div>
						</div>
					</div>
				</section>
			</main>
			<Siblings self="@rtorcato/design-ai" />
		</Layout>
	)
}
