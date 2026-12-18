import { Link } from 'react-router-dom';
import { ArrowRight, Star, Target } from 'lucide-react';
import Bulb from '../components/graphics/Bulb';
import EvolutionBlocks from '../components/graphics/EvolutionBlocks';
import ChipIcon from '../components/ui/ChipIcon';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import TiltCard from '../components/ui/TiltCard';
import SectionHeading, { Eyebrow } from '../components/ui/SectionHeading';
import Spark from '../components/ui/Spark';
import { storyMilestones, values } from '../data/about';

function FounderBadge() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[1.75rem] bg-brand-navy p-8 text-white shadow-premium-hover">
      <div className="glow-dark pointer-events-none absolute inset-0" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 320 400" aria-hidden="true">
        <circle cx="160" cy="170" r="112" fill="none" stroke="#6AA8F0" strokeOpacity="0.25" strokeDasharray="4 8" />
        <circle cx="160" cy="170" r="84" fill="none" stroke="#DFA421" strokeOpacity="0.5" strokeWidth="1.5" />
        <path d="M48 170 H 76 M244 170 H 272 M160 58 V 86" stroke="#6AA8F0" strokeOpacity="0.4" />
      </svg>
      <div className="relative flex h-full flex-col">
        <span className="mono-label text-brand-secondary">FIG. 03 · Founder</span>
        <div className="mt-10 flex flex-1 items-start justify-center">
          <span className="flex h-[136px] w-[136px] items-center justify-center rounded-full bg-white font-heading text-5xl font-extrabold tracking-tight text-brand-navy shadow-premium">
            VK
          </span>
        </div>
        <div>
          <p className="font-heading text-xl font-bold text-white">Vardhan Khinvasara</p>
          <p className="mono-label mt-1 text-[10px] text-brand-gold">Founder, The Curious Creators</p>
        </div>
      </div>
      <Spark className="absolute right-8 top-20 h-6 w-6 text-brand-gold" />
    </div>
  );
}

export default function About() {
  return (
    <div className="overflow-x-clip">
      <PageHeader
        eyebrow="Our Journey"
        title="Empowering Curious Minds to"
        highlight="Build the Future."
        intro="We are a hands-on STEM and technology initiative where students explore robotics, artificial intelligence, engineering and design by building real-world solutions."
        aside={<Bulb />}
      />

      <section className="py-24 md:py-32" aria-labelledby="origin-title">
        <div className="mx-auto grid max-w-site gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-6">
            <Eyebrow>Our Origin</Eyebrow>
            <h2 id="origin-title" className="mt-4 font-heading text-[2rem] font-extrabold leading-[1.1] tracking-tight text-brand-navy md:text-5xl">
              From Curiosity to Real-World Creation
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-brand-ink/70">
              The Curious Creators was born from a simple belief: students learn technology best when they are given the
              opportunity to build it. Our journey is rooted in robotics, engineering, artificial intelligence and
              hands-on experimentation.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-brand-ink/70">
              Instead of limiting learning to textbooks and predefined experiments, we create an environment where
              students can design, prototype, program, test, fail, iterate and build functional technology.
            </p>
          </Reveal>
          <div className="flex flex-col gap-5 lg:col-span-6">
            <Reveal delay={0.05} className="group sheet flex gap-5 p-7">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                <Target className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-xl font-bold text-brand-navy">Our Mission</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-brand-ink/70">
                  To empower the next generation of creators through hands-on STEM education, Robotics, Artificial
                  Intelligence, Engineering, Design Thinking and real-world problem solving.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.12} className="group sheet flex gap-5 p-7">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold-deep">
                <Star className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-xl font-bold text-brand-navy">Our Vision</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-brand-ink/70">
                  To build a generation of curious, confident and technically capable creators who can identify
                  problems, design solutions and turn ideas into reality.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y border-brand-navy/[0.06] bg-white/60 py-24 md:py-32" aria-labelledby="founder-title">
        <div className="mx-auto grid max-w-site gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-5">
            <FounderBadge />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <Eyebrow>Leadership</Eyebrow>
            <h2 id="founder-title" className="mt-4 font-heading text-[2rem] font-extrabold leading-[1.1] tracking-tight text-brand-navy md:text-5xl">
              Meet the Founder
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-brand-ink/70">
              Vardhan Khinvasara is an engineering and robotics enthusiast focused on building practical technology and
              creating opportunities for students to experience engineering beyond the classroom. His work spans
              robotics, autonomous systems, artificial intelligence, embedded systems, software and technology-driven
              education.
            </p>
            <blockquote className="my-8 border-l-4 border-brand-gold pl-6 font-heading text-2xl font-semibold italic leading-snug text-brand-navy">
              “We don't just teach technology. We create an environment where students learn to build it.”
            </blockquote>
            <p className="text-lg leading-relaxed text-brand-ink/70">
              Through Curious Creators, the goal is to bridge the gap between learning concepts and actually building
              with them, giving students the tools, mentorship and environment to experiment, engineer and create.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-24 md:py-32" aria-labelledby="values-title">
        <div className="mx-auto max-w-site px-5 sm:px-8">
          <SectionHeading id="values-title" eyebrow="Operating Code" title="Our Core Values" intro="The principles that guide how we learn, build, teach and create." />
          <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 0.07}>
                <TiltCard className="group sheet h-full p-7 transition-shadow duration-300 hover:shadow-premium-hover">
                  <ChipIcon name={v.icon} />
                  <h3 className="mt-6 font-heading text-xl font-bold text-brand-navy">{v.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-brand-ink/65">{v.desc}</p>
                </TiltCard>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-brand-navy/[0.06] bg-brand-beige/40 py-24 md:py-32" aria-labelledby="evolution-title">
        <div className="mx-auto max-w-site px-5 sm:px-8">
          <SectionHeading id="evolution-title" eyebrow="Timeline" title="Evolution of Brand" />
          <div className="mt-16">
            <EvolutionBlocks milestones={storyMilestones} />
          </div>
          <Reveal className="mt-14 flex justify-center">
            <Link to="/contact" className="btn-primary">
              Build the next phase with us <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
