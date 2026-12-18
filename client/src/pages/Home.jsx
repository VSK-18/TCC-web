import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CalendarDays, MapPin, Rocket } from 'lucide-react';
import ArmStage from '../components/graphics/ArmStage';
import { useIntroPhase } from '../components/intro/introState';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import GearTrain from '../components/graphics/GearTrain';
import SensorDemo from '../components/graphics/SensorDemo';
import CompetitionTrack from '../components/graphics/CompetitionTrack';
import CircuitJourney from '../components/graphics/CircuitJourney';
import StatsBand from '../components/graphics/StatsBand';
import ChipIcon from '../components/ui/ChipIcon';
import Reveal from '../components/ui/Reveal';
import SectionHeading, { Eyebrow } from '../components/ui/SectionHeading';
import Spark from '../components/ui/Spark';
import Marquee from '../components/ui/Marquee';
import TiltCard from '../components/ui/TiltCard';
import { scrollToTarget } from '../hooks/lenis';
import {
  competitions,
  journeySteps,
  philosophy,
  programTabs,
  programs,
  schoolBenefits,
  stats,
  whyChooseUs,
} from '../data/home';

const subjects = ['Robotics', 'AI', 'Electronics', 'Coding', 'CAD', 'Design'];

const heroWords = ['Future.', 'Robots.', 'Circuits.', 'Code.'];

// The headline's last word cycles through what students build, settling on "Future." for screen readers.
function RotatingWord({ run }) {
  const reduced = usePrefersReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!run || reduced) return undefined;
    const id = window.setInterval(() => setI((n) => (n + 1) % heroWords.length), 2600);
    return () => window.clearInterval(id);
  }, [run, reduced]);
  return (
    <span className="relative inline-block text-brand-primary">
      <span className="sr-only">Future.</span>
      <span aria-hidden="true" className="relative inline-grid">
        {/* Holds the line at the widest word, so nothing below jumps. */}
        <span className="invisible col-start-1 row-start-1">Circuits.</span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={heroWords[i]}
            className="col-start-1 row-start-1"
            initial={{ y: '0.55em', opacity: 0, filter: 'blur(6px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: '-0.55em', opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {heroWords[i]}
          </motion.span>
        </AnimatePresence>
      </span>
      <svg className="absolute -bottom-2 left-0 h-4 w-full sm:-bottom-3" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
        <motion.path
          d="M4 14 C 80 4, 200 4, 296 12"
          fill="none"
          stroke="#DFA421"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: run ? 1 : 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease: 'easeOut' }}
        />
      </svg>
    </span>
  );
}

function Hero() {
  // While the intro film plays, the hero waits behind it, then rises in as it fades.
  const ready = useIntroPhase() !== 'playing';
  const goToPrograms = (e) => {
    e.preventDefault();
    scrollToTarget(document.getElementById('programs'));
  };
  const rise = (delay) => ({
    initial: { opacity: 0, y: 28 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section className="relative overflow-hidden pt-28 lg:pt-32" aria-labelledby="hero-title">
      <div className="glow-light pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-site items-center gap-8 px-5 pb-16 sm:px-8 lg:grid-cols-12 lg:pb-20">
        <div className="lg:col-span-5">
          <motion.div {...rise(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-primary/20 bg-white/70 px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-wider text-brand-primary backdrop-blur">
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" /> Premium STEM Ecosystem
            </span>
          </motion.div>
          <motion.h1
            id="hero-title"
            {...rise(0.08)}
            className="mt-6 font-heading text-[3.4rem] font-extrabold leading-[0.95] tracking-tight text-brand-navy sm:text-7xl xl:text-[5.4rem]"
          >
            Build the <RotatingWord run={ready} />
          </motion.h1>
          <motion.p {...rise(0.16)} className="mt-8 max-w-xl text-lg leading-relaxed text-brand-ink/70 md:text-xl">
            At The Curious Creators, every challenge begins with curiosity, every idea becomes a creation, and every
            student becomes an innovator.
          </motion.p>
          <motion.div {...rise(0.24)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#programs" onClick={goToPrograms} className="btn-primary">
              Explore Programs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link to="/contact?topic=school" className="btn-ghost">
              Partner With Us
            </Link>
          </motion.div>
          <motion.ul {...rise(0.32)} className="mt-10 flex flex-wrap gap-x-4 gap-y-2" aria-label="What students learn">
            {subjects.map((s, i) => (
              <li key={s} className="mono-label flex items-center gap-4 text-brand-navy/55">
                {i > 0 && <Spark className="h-2 w-2 text-brand-gold" />}
                {s}
              </li>
            ))}
          </motion.ul>
        </div>
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <ArmStage hold={!ready} />
        </motion.div>
      </div>
    </section>
  );
}

// A navy band of everything students get their hands on, drifting past under the hero.
function LabBand() {
  const items = [...programs.map((p) => p.title), ...competitions.map((c) => c.title)];
  return (
    <div className="relative overflow-hidden py-6">
      <div className="-mx-4 -rotate-[1.2deg] bg-brand-navy py-4 shadow-premium">
        <Marquee
          items={items}
          label="Our labs and the competitions we train for"
          className="font-heading text-lg font-bold tracking-tight text-white md:text-2xl"
        />
      </div>
    </div>
  );
}

function Philosophy() {
  const ref = useRef(null);
  return (
    <section ref={ref} className="relative border-y border-brand-navy/[0.06] bg-white/60 py-24 md:py-32" aria-labelledby="philosophy-title">
      <div className="mx-auto grid max-w-site gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-4">
          <Eyebrow>Our Philosophy</Eyebrow>
          <h2 id="philosophy-title" className="mt-4 font-heading text-5xl font-extrabold leading-[1.02] tracking-tight text-brand-navy md:text-7xl">
            Be <span className="text-brand-primary">Curious.</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-brand-ink/70">
            Innovation doesn't happen in a vacuum. It starts with the freedom to wonder, the courage to explore, and the
            tools to engineer.
          </p>
          <p className="mono-label mt-8 text-brand-navy/45">Scroll to turn the gears</p>
        </Reveal>
        <div className="lg:col-span-8">
          <GearTrain items={philosophy} targetRef={ref} />
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  return (
    <section className="py-24 md:py-32" aria-labelledby="why-title">
      <div className="mx-auto max-w-site px-5 sm:px-8">
        <SectionHeading
          id="why-title"
          eyebrow="Core Values"
          title="Why The Curious Creators?"
          intro="An environment engineered for creative problem-solvers, builders, and future technology leaders."
        />
        <ul className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.map((card, i) => (
            <Reveal as="li" key={card.title} delay={(i % 3) * 0.08}>
              <TiltCard className="group sheet h-full p-7 transition-shadow duration-300 hover:shadow-premium-hover">
                <ChipIcon name={card.icon} tone={card.icon === 'Sparkles' ? 'gold' : 'blue'} />
                <h3 className="mt-6 font-heading text-xl font-bold text-brand-navy">{card.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-brand-ink/65">{card.desc}</p>
              </TiltCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function SensorSection() {
  return (
    <section className="relative overflow-hidden bg-brand-beige/45 py-24 md:py-32" aria-labelledby="sensor-title">
      <div className="relative mx-auto max-w-site px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="sensor-title"
            align="left"
            eyebrow="FIG. 02 · Sense → Think → Act"
            title="How a robot thinks: the control loop"
            className="lg:col-span-7"
          />
          <Reveal className="text-lg leading-relaxed text-brand-ink/70 lg:col-span-5" delay={0.1}>
            Every autonomous robot runs one loop: sense, think, act. This rover times ultrasonic echoes to measure the
            gap to a box, and a controller turns that gap into motor power twenty times a second. Compare if / else with
            P and PD control, tune the gains, add sensor noise and a filter, and read the result on the scope, the same
            way engineers tune real robots.
          </Reveal>
        </div>
        <Reveal className="mt-12" delay={0.1}>
          <SensorDemo />
        </Reveal>
      </div>
    </section>
  );
}

function Programs() {
  const [tab, setTab] = useState('All');
  const shown = tab === 'All' ? programs : programs.filter((p) => p.category === tab);

  return (
    <section id="programs" className="scroll-mt-4 py-24 md:py-32" aria-labelledby="programs-title">
      <div className="mx-auto max-w-site px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="programs-title"
            align="left"
            eyebrow="Syllabus"
            title="Innovation Labs"
            intro="Ten labs, from first circuits to championship robots. Filter by what your student loves."
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter programs">
            {programTabs.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-pressed={tab === t}
                className={`relative min-h-[40px] rounded-full px-4 font-heading text-sm font-semibold transition-colors ${
                  tab === t ? 'text-white' : 'bg-white text-brand-navy/70 ring-1 ring-brand-navy/10 hover:text-brand-navy'
                }`}
              >
                {tab === t && (
                  <motion.span layoutId="program-tab" className="absolute inset-0 rounded-full bg-brand-navy" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.ul layout className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => (
              <motion.li
                layout
                key={p.title}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <TiltCard className="group sheet flex h-full flex-col p-7 transition-shadow duration-300 hover:shadow-premium-hover">
                  <div className="flex items-start justify-between gap-4">
                    <ChipIcon name={p.icon} size="sm" />
                    <span className="mono-label rounded-full bg-brand-primary/[0.07] px-2.5 py-1 text-brand-primary">{p.category}</span>
                  </div>
                  <h3 className="mt-6 font-heading text-xl font-bold text-brand-navy">{p.title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-brand-ink/65">{p.desc}</p>
                  <Link
                    to={`/contact?form=register&program=${encodeURIComponent(p.title)}`}
                    className="mt-6 inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-brand-primary transition-colors hover:text-brand-gold-deep"
                  >
                    Register Interest <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </TiltCard>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  );
}

function Journey() {
  return (
    <section className="relative border-t border-brand-navy/[0.06] bg-white/60 py-24 md:py-32" aria-labelledby="journey-title">
      <div className="mx-auto max-w-site px-5 sm:px-8">
        <SectionHeading
          id="journey-title"
          eyebrow="Roadmap"
          title="The Student Journey"
          intro="From initial curiosity to leadership in research labs and global competition networks."
        />
        <div className="mt-16">
          <CircuitJourney steps={journeySteps} />
        </div>
      </div>
    </section>
  );
}

function Schools() {
  return (
    <section className="py-24 md:py-32" aria-labelledby="schools-title">
      <div className="mx-auto grid max-w-site gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-5">
          <Eyebrow>For Institutes</Eyebrow>
          <h2 id="schools-title" className="mt-4 font-heading text-[2rem] font-extrabold leading-[1.1] tracking-tight text-brand-navy md:text-5xl">
            Empower Your Campus With High-Tier STEM Labs
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-ink/70">
            We design and integrate comprehensive STEM environments that align with international standards. We supply
            components, setup benches, configure software, and station expert mentors.
          </p>
          <Link to="/contact?topic=school" className="btn-primary mt-8">
            Book a Meeting <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
        <ul className="flex flex-col gap-3 lg:col-span-7">
          {schoolBenefits.map((b, i) => (
            <Reveal
              as="li"
              key={b.title}
              delay={i * 0.06}
              className="group flex items-start gap-5 rounded-2xl border border-brand-navy/10 bg-white p-5 shadow-sheet transition-all duration-300 hover:border-brand-gold/50 hover:shadow-premium"
            >
              <ChipIcon name={b.icon} size="sm" />
              <div>
                <h3 className="font-heading text-lg font-bold text-brand-navy">{b.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-brand-ink/65">{b.desc}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Events come from the admin dashboard. The section only appears when there are
// upcoming ones, so the page never shows an empty block.
function useUpcomingEvents() {
  const [events, setEvents] = useState([]);
  useEffect(() => {
    let alive = true;
    axios
      .get('/api/events')
      .then((res) => {
        if (!alive || !Array.isArray(res.data)) return;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const upcoming = res.data
          .filter((e) => e?.title && e?.date && new Date(e.date) >= today)
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 3);
        setEvents(upcoming);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return events;
}

function Events({ events }) {
  return (
    <section className="pb-24 md:pb-32" aria-labelledby="events-title">
      <div className="mx-auto max-w-site px-5 sm:px-8">
        <SectionHeading id="events-title" align="left" eyebrow="Coming up" title="Upcoming events" />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {events.map((ev) => {
            const d = new Date(ev.date);
            return (
              <Reveal as="li" key={ev._id ?? ev.title} className="sheet flex gap-5 p-6">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-navy text-white">
                  <span className="font-heading text-2xl font-bold leading-none">{d.getDate()}</span>
                  <span className="mono-label mt-1 text-[10px] text-brand-gold">{d.toLocaleString('en-IN', { month: 'short' })}</span>
                </div>
                <div>
                  {ev.category && <span className="mono-label text-brand-primary">{ev.category}</span>}
                  <h3 className="mt-1 font-heading text-lg font-bold text-brand-navy">{ev.title}</h3>
                  {ev.description && <p className="mt-1 text-sm leading-relaxed text-brand-ink/65">{ev.description}</p>}
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-brand-ink/55">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
                    </span>
                    {ev.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {ev.location}
                      </span>
                    )}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="px-5 pb-24 sm:px-8 md:pb-32">
      <Reveal className="relative mx-auto max-w-site overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-16 text-center text-white sm:px-12 md:py-20">
        <div className="glow-dark pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,201,77,0.35),transparent_65%)]" />
        <div className="relative">
          <Spark className="mx-auto h-9 w-9 text-brand-gold motion-safe:animate-[spin_12s_linear_infinite]" />
          <h2 className="mt-6 font-heading text-5xl font-extrabold tracking-tight text-white md:text-7xl">Be Curious.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/75">
            Interested in booking a school consultation, registering a student, or sponsoring lab setups? Start the
            conversation.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/contact?form=register" className="btn-gold">
              Register a student <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/contact?topic=school" className="btn-ghost-dark">
              Book a school meeting
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const events = useUpcomingEvents();
  return (
    <div className="overflow-x-clip">
      <Hero />
      <LabBand />
      <Philosophy />
      <WhyUs />
      <SensorSection />
      <Programs />
      <section className="border-t border-brand-navy/[0.06] bg-brand-beige/30" aria-labelledby="competitions-title">
        <CompetitionTrack
          competitions={competitions}
          heading={
            <SectionHeading
              id="competitions-title"
              align="left"
              eyebrow="Championships"
              title="Competitions Calendar"
              intro="We prepare students to take stage at major national and international technological robotics arenas."
            />
          }
        />
      </section>
      <Journey />
      <StatsBand stats={stats} />
      <Schools />
      {events.length > 0 && <Events events={events} />}
      <ClosingCta />
    </div>
  );
}
