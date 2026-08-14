import { motion } from 'framer-motion'
import { Calendar, ExternalLink, Github, MapPin, Mail, Phone, Play } from 'lucide-react'
import { Link } from 'react-router-dom'

type PortfolioEntry = {
  period: string
  title: string
  description: string
  achievements: string[]
  link?: string
  demo?: string
}

function Portfolio() {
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
    // {
    //   period: 'Jul 2026 – Sep 2026',
    //   title: 'Software Engineering Internship — Man Group',
    //   description:
    //     'Built production tooling and agent systems on firm-wide infrastructure: React dashboards, Kubernetes deployments, and an MCP-backed storage analysis agent.',
    //   achievements: [
    //     'Built a full-stack, end-to-end tested tech radar dashboard with a React frontend and backend integrating with firm-wide metrics services via APIs and Kafka.',
    //     'Deployed the application, cron jobs, and workers to Kubernetes, configuring Traefik and External Secrets with HashiCorp Vault, and provisioning supporting infrastructure with Terraform.',
    //     'Developed a storage analysis agent (TUI & Slack) to attribute storage resources to internal teams, wiring together tools to search firm-wide repositories, query Active Directory, inspect Git history and Terraform configurations, and access internal tooling and metrics through abstracted MCP functions.',
    //     'Curated a test set of storage-resource-to-team mapping tasks and created tooling to robustly evaluate the agent, enabling informed and semi-automated iteration of its tooling and knowledge base.',
    //   ],
    // },
    {
      period: 'Feb 2025 – Ongoing',
      title: 'Founder & Software Engineer — DealerOS',
      link: 'https://dealeros.tech',
      description:
        'Founded and shipped DealerOS: worked with dealerships to design, build, and put a full-stack management platform into production as their day-to-day core system, then sold, onboarded, and supported multiple live deployments.',
      achievements: [
        'A full dealership product: inventory lifecycle management & invoicing; fully integrated accounting & VAT handling across different tax regimes, refunds, and part-exchanges; full statistics page showing per-vehicle sales performance metrics and dealership profitability; automated CRM using LLMs to categorise email enquiries and match customer vehicle interest to available and future stock; calendar and tasks with web push notifications; integration with TfL, DVLA, BCA, Autotrader, Facebook, Carwow, AACars, Cargurus, and other third-party services via API/SFTP/web scraping; fully configurable promotional public websites integrating with the dealer management system.',
        'Built robust web-scraping pipelines for ~10 sites of varying architectures, reverse-engineering reliable ways to automate data gathering and vehicle listing. Built tooling and services to proxy traffic, rate-limit requests across deployments, clean and normalise data, and add metrics & alerting for errors and unexpected schema drift.',
        'Self-hosted the entire stack: CI/CD pipelines that validate, build, and push images to an image registry and automate Kubernetes manifest deployment to staging and production hosts, with Prometheus and custom tooling for alerting.',
      ],
    },
    {
      period: 'Jul 2025 – Sep 2025',
      title: 'Software Engineering Internship — Techex',
      description: 'Streaming infrastructure, encoder tooling, and UI stability work at Techex.',
      achievements: [
        'Implemented a Rust WHIP/WebRTC output module, parsing incoming PES packets then repackaging and sending out RTP packets to the external peer (custom WebRTC UI component & external servers), debugging using Wireshark.',
        'Automated encoder parameter tuning using Python, replacing manual sequential alignment and testing of encoded vs raw clips with a simple-to-use Python CLI, saving over a week of manual effort per round of testing.',
        'Rearchitected core UI components to avoid pernicious issues stemming from unmount/remount cycles, debugged and introduced reference counting for socket subscriptions, and dramatically simplified MobX store usage — resulting in a more performant and stable UI.',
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
    {
      period: 'Nov 2024 – Dec 2024',
      title: 'Convolutional Neural Network (from scratch in C++)',
      link: 'https://github.com/madmax755/cnn-from-scratch',
      demo: '/cnn-demo',
      description: 'Built a CNN library from scratch in C++ for image classification.',
      achievements: [
        'Implemented convolutional, pooling, and dense layers, a custom Tensor3D class, and AdamW optimisation.',
        'Designed custom optimisers (SGD, Momentum, Adam, AdamW with gradient clipping).',
        'Trained on MNIST with augmentation, achieving 99.4% accuracy.',
      ],
    },
  ]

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
        <div className="max-w-3xl mx-auto relative">
          <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-electric/30 hidden md:block" aria-hidden />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-10 md:space-y-12 md:pl-10"
          >
            {experiences.map((exp, index) => (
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
