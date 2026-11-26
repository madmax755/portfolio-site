import { motion } from 'framer-motion'
import { Calendar, ExternalLink, Github, MapPin, Mail, Phone, Play } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'

type PortfolioEntry = {
  period: string
  title: string
  description: string
  achievements: string[]
  link?: string
  demo?: string
}

type Tab = 'experience' | 'projects'

function Portfolio() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: Tab = searchParams.get('tab') === 'projects' ? 'projects' : 'experience'

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.42,
      },
    },
  }

  const experiences: PortfolioEntry[] = [
    {
      period: 'Feb 2025 – Ongoing',
      title: 'Founder & Software Engineer — DealerOS',
      link: 'https://dealeros.tech',
      description:
        'Founded DealerOS: worked with dealerships to design and build a full-stack management platform that runs as their day-to-day core system, then sold it to, onboarded, and now support four dealerships.',
      achievements: [
        'Built accounting and VAT handling across tax regimes, refunds, and part-exchanges, and an LLM-driven CRM that categorises email enquiries and matches buyer interest to current and future stock.',
        'Built web-scraping and listing pipelines for ~10 sites (Autotrader, BCA, Facebook, Carwow, and others), with tooling to proxy traffic, rate-limit across deployments, normalise data, and alert on errors and schema drift.',
        'Self-hosted the entire stack: CI/CD that validates, builds, and pushes images, then deploys Kubernetes manifests to staging and production, with Prometheus and custom alerting.',
      ],
    },
    {
      period: 'Jun 2026 – Sep 2026',
      title: 'Software Engineering Internship — Man Group',
      description:
        'Built production tooling and agent systems on firm-wide infrastructure: React dashboards, Kubernetes deployments, and an MCP-backed storage analysis agent. Received a return offer.',
      achievements: [
        'Built Magpie, a storage-attribution agent with a TUI and dashboard: batch-orchestrated investigations across storage resources and surfaced ownership in one UI, reconciling conflicting sources of truth with data-quality checks so attributions were credible.',
        'Built a full-stack, end-to-end tested tech radar dashboard (React + backend) integrating firm-wide metrics via APIs and Kafka.',
        'Deployed the tech radar (app, cron jobs, workers) on Kubernetes with Traefik and External Secrets / Vault, and provisioned supporting infrastructure with Terraform.',
      ],
    },
    {
      period: 'Jul 2025 – Sep 2025',
      title: 'Software Engineering Internship — Techex',
      description: 'Streaming infrastructure, encoder tooling, and UI stability work at Techex.',
      achievements: [
        'Implemented a Rust WHIP/WebRTC output module, parsing incoming PES packets then repackaging and sending out RTP packets to the external peer (custom WebRTC UI component & external servers), debugging using Wireshark.',
        'Automated encoder parameter tuning using Python, replacing manual sequential alignment and testing of encoded vs raw clips with a simple-to-use Python CLI, saving over a week of manual effort per round of testing.',
        'Rearchitected core UI components to remove unmount/remount cycles, added reference counting for socket subscriptions, and simplified MobX store usage, making the UI faster and more stable.',
      ],
    },
    {
      period: 'Jul 2024 – Sep 2024',
      title: 'Assistant Systems Engineer — Martin Baker Aircraft Company',
      description:
        'Pyrotechnic modelling and Monte Carlo sensitivity analysis for solid rocket motors.',
      achievements: [
        'Developed and validated pyrotechnic models for solid rocket motors using in-house simulation software, balancing model accuracy and generalisability through cross-validation techniques.',
        'Executed Monte Carlo simulations to analyse sensitivity of performance parameters (impulse, action time) to variations in propellant burn rate profiles.',
      ],
    },
  ]

  const projects: PortfolioEntry[] = [
    {
      period: 'Nov 2024 – Dec 2024',
      title: 'Convolutional Neural Network (from scratch in C++)',
      link: 'https://github.com/madmax755/cnn-from-scratch',
      demo: '/cnn-demo',
      description: 'Built a CNN library from scratch in C++ for image classification.',
      achievements: [
        'Implemented convolutional, pooling, and dense layers on a custom Tensor3D class.',
        'Designed custom optimisers (SGD, Momentum, Adam, AdamW with gradient clipping).',
        'Trained on MNIST with augmentation, achieving 99.4% accuracy.',
      ],
    },
    {
      period: 'Sep 2024 – Oct 2024',
      title: 'Feedforward Neural Network (from scratch in C++)',
      link: 'https://github.com/madmax755/mlp-from-scratch',
      demo: '/sentiment-demo',
      description: 'Implemented a classic MLP neural network entirely in C++ without ML libraries.',
      achievements: [
        'Configurable network topologies with ReLU, Sigmoid, and Softmax activations, and multi-threaded training.',
        'Optimisers: SGD, Momentum, NAG, Adam, AdamW.',
        'Reached 91% accuracy on MNIST digit classification.',
      ],
    },
  ]

  const tabs: { id: Tab; label: string; entries: PortfolioEntry[] }[] = [
    { id: 'experience', label: 'Experience', entries: experiences },
    { id: 'projects', label: 'Projects', entries: projects },
  ]
  const entries = tab === 'projects' ? projects : experiences

  return (
    <div className="pt-6">
      <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-6xl mx-auto relative">
          <div
            className="absolute -top-4 right-4 md:right-12 w-40 h-24 bg-hot/35 border-2 border-cream/30 rotate-[-8deg] pointer-events-none hidden sm:block"
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48 }}
            className="relative z-10 max-w-3xl"
          >
            <p className="tech-bracket font-display font-bold text-hot uppercase tracking-[0.35em] text-xs mb-5">Portfolio</p>
            <h1 className="font-display font-bold text-cream text-4xl md:text-6xl lg:text-7xl leading-[0.95] mb-8 uppercase tracking-tight">
              Experience
              <br />
              <span className="text-electric glitch-text">&amp; projects</span>
            </h1>
            <div className="relative pl-5 border-l-4 border-electric bg-panel/50 border-y border-r border-cream/10 py-4 pr-4">
              <p className="text-lg md:text-xl text-cream/80 font-semibold max-w-2xl">
                Software engineering, machine learning, and systems — the work I am most excited to talk about.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pb-20 md:pb-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3 mb-10 md:mb-12" role="tablist" aria-label="Portfolio sections">
            {tabs.map((t) => {
              const active = t.id === tab
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={active}
                  aria-controls="portfolio-panel"
                  onClick={() => setSearchParams(t.id === 'experience' ? {} : { tab: t.id }, { replace: true })}
                  className={`inline-flex items-center gap-2 font-display font-bold text-xs md:text-sm uppercase tracking-[0.2em] px-4 py-2.5 border-2 transition-colors ${
                    active
                      ? 'bg-electric text-ink border-ink'
                      : 'text-cream border-cream/25 hover:border-electric hover:text-electric'
                  }`}
                >
                  {t.label}
                  <span className={active ? 'text-ink/60' : 'text-cream/40'}>{t.entries.length}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="max-w-3xl mx-auto relative" role="tabpanel" id="portfolio-panel" aria-labelledby={`tab-${tab}`}>
          <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-electric/30 hidden md:block" aria-hidden />

          <motion.div
            key={tab}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-10 md:space-y-12 md:pl-10"
          >
            {entries.map((exp, index) => (
              <motion.article
                key={exp.title}
                variants={itemVariants}
                className={`card relative overflow-visible ${
                  index % 2 === 0
                    ? 'md:-rotate-[0.35deg] md:translate-x-1'
                    : 'md:rotate-[0.35deg] md:-translate-x-1'
                } ${index % 2 === 0 ? 'border-t-4 border-t-electric' : 'border-t-4 border-t-hot'}`}
              >
                <div
                  className="absolute -top-3 -right-3 w-16 h-8 bg-electric/90 border-2 border-ink z-10 rotate-6 pointer-events-none hidden sm:block"
                  aria-hidden
                />
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Calendar className="text-electric shrink-0" size={20} strokeWidth={2.25} />
                    <span className="font-display font-bold text-[11px] uppercase tracking-[0.2em] text-ink bg-electric px-3 py-1.5 border-2 border-ink">
                      {exp.period}
                    </span>
                  </div>
                  {(exp.link || exp.demo) && (
                    <div className="flex flex-wrap gap-2">
                      {exp.demo && (
                        <Link
                          to={exp.demo}
                          className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-[0.15em] text-cream border-2 border-cream/25 px-3 py-1.5 hover:border-electric hover:text-electric hover:bg-electric/10 transition-colors"
                          title="Try Demo"
                        >
                          <Play size={14} fill="currentColor" />
                          Demo
                        </Link>
                      )}
                      {exp.link && exp.link.includes('github') && (
                        <motion.a
                          href={exp.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-[0.15em] text-cream border-2 border-cream/25 px-3 py-1.5 hover:border-electric hover:text-electric transition-colors"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          title="View Source"
                        >
                          <Github size={14} />
                          Code
                        </motion.a>
                      )}
                      {exp.link && !exp.link.includes('github') && (
                        <motion.a
                          href={exp.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-[0.15em] text-cream border-2 border-cream/25 px-3 py-1.5 hover:border-electric hover:text-electric transition-colors"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <ExternalLink size={14} />
                          Visit
                        </motion.a>
                      )}
                    </div>
                  )}
                </div>

                <h2 className="font-display font-bold text-xl md:text-2xl text-cream mb-3 leading-snug uppercase tracking-tight">
                  {exp.title}
                </h2>

                <p className="text-cream/75 mb-5 leading-relaxed font-semibold">{exp.description}</p>

                <ul className="space-y-3">
                  {exp.achievements.map((achievement, i) => (
                    <motion.li
                      key={i}
                      className="text-cream/85 flex gap-3 items-start font-medium"
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * i }}
                    >
                      <span className="mt-2 w-2 h-2 bg-hot shrink-0 border border-cream/30" aria-hidden />
                      <span>{achievement}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-surface border-y-2 border-electric/25 relative overflow-hidden">
        <div
          className="absolute top-10 right-[8%] w-48 h-48 border-2 border-hot/35 rotate-12 pointer-events-none"
          aria-hidden
        />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display font-bold text-cream text-3xl md:text-5xl mb-4 uppercase tracking-tight">
              Let&apos;s build something
            </h2>
            <p className="text-lg text-cream/70 mb-14 max-w-2xl mx-auto font-semibold">
              I am always interested in new opportunities and sharp problems. If that sounds like your team, get in touch.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 text-left">
              <motion.div
                className="card border-l-[8px] border-l-hot md:translate-y-2 bg-panel-bright/50"
                whileHover={{ y: -2 }}
              >
                <Mail className="text-hot mb-4" size={28} strokeWidth={2.25} />
                <h3 className="font-display font-bold text-cream uppercase text-xs tracking-[0.2em] mb-2">Email</h3>
                <p className="text-cream/75 font-semibold">max@maxkendall.com</p>
              </motion.div>

              <motion.div className="card border-l-[8px] border-l-electric md:-translate-y-2" whileHover={{ y: -2 }}>
                <Phone className="text-electric mb-4" size={28} strokeWidth={2.25} />
                <h3 className="font-display font-bold text-cream uppercase text-xs tracking-[0.2em] mb-2">Phone</h3>
                <p className="text-cream/75 font-semibold">07400 502233</p>
              </motion.div>

              <motion.div
                className="card border-l-[8px] border-l-hot md:translate-y-2 bg-panel-bright/50"
                whileHover={{ y: -2 }}
              >
                <MapPin className="text-hot mb-4" size={28} strokeWidth={2.25} />
                <h3 className="font-display font-bold text-cream uppercase text-xs tracking-[0.2em] mb-2">Location</h3>
                <p className="text-cream/75 font-semibold">United Kingdom</p>
              </motion.div>
            </div>

            <motion.a
              href="mailto:max@maxkendall.com"
              className="btn-primary inline-block"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Email me
            </motion.a>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Portfolio
