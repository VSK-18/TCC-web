import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck } from 'lucide-react';
import FtcStage from '../components/graphics/FtcStage';
import SeasonGantt from '../components/graphics/SeasonGantt';
import ChipIcon from '../components/ui/ChipIcon';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import TiltCard from '../components/ui/TiltCard';
import SectionHeading, { Eyebrow } from '../components/ui/SectionHeading';
import { ftcMilestones, ftcPillars, seasonMonths, whyEnroll } from '../data/ftc';

export default function FTC() {
  return (
    <div className="overflow-x-clip">
      <PageHeader
        eyebrow="Advanced Robotics Program"
        title="FIRST Tech Challenge"
        highlight="(FTC)"
        intro="The ultimate competitive robotics program for middle and high school students. Design, build, program, and operate heavy-duty metal robots in an intense alliance format."
        aside={<FtcStage />}
      >
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to="/contact?program=FTC" className="btn-primary">
            Register Team <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a href="#season" className="btn-ghost">
            See the season plan
          </a>
        </div>
      </PageHeader>

      <section className="py-24 md:py-32" aria-labelledby="what-title">
        <div className="mx-auto grid max-w-site gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Reveal>
            <Eyebrow>The Competition</Eyebrow>
            <h2 id="what-title" className="mt-4 font-heading text-[2rem] font-extrabold leading-[1.1] tracking-tight text-brand-navy md:text-5xl">
              What is FTC?
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-brand-ink/70">
              FIRST Tech Challenge is an international robotics competition designed for students to learn coding,
              engineering design processes, business outreach, and presentation strategy.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-brand-ink/70">
              Guided by adult mentors, students build metal robots utilizing advanced sensor hubs, programming SDKs, and
              industrial components to compete in a high-speed game matching alliance strategy.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="relative overflow-hidden rounded-[1.75rem] bg-brand-navy p-8 text-white shadow-premium-hover md:p-10">
            <div className="glow-dark pointer-events-none absolute inset-0" />
            <div className="relative">
              <h3 className="font-heading text-2xl font-bold text-white">Why Enroll through us?</h3>
              <ul className="mt-6 flex flex-col gap-5">
                {whyEnroll.map((item) => (
                  <li key={item.title} className="flex items-start gap-4">
                    <CircleCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-gold" aria-hidden="true" />
                    <p className="text-[15px] leading-relaxed text-white/75">
                      <strong className="font-heading font-semibold text-white">{item.title}:</strong> {item.desc}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-brand-navy/[0.06] bg-white/60 py-24 md:py-32" aria-labelledby="pillars-title">
        <div className="mx-auto max-w-site px-5 sm:px-8">
          <SectionHeading id="pillars-title" eyebrow="Core Skills" title="Pillars of FTC" intro="An FTC season is far more than building a robot. These are the eight skills a team grows together." />
          <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ftcPillars.map((p, i) => (
              <Reveal as="li" key={p.title} delay={(i % 4) * 0.06}>
                <TiltCard className="group sheet h-full p-6 transition-shadow duration-300 hover:shadow-premium-hover">
                  <ChipIcon name={p.icon} size="sm" tone={p.icon === 'Award' ? 'gold' : 'blue'} />
                  <h3 className="mt-5 font-heading text-lg font-bold text-brand-navy">{p.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-brand-ink/65">{p.desc}</p>
                </TiltCard>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section id="season" className="scroll-mt-4 py-24 md:py-32" aria-labelledby="season-title">
        <div className="mx-auto max-w-site px-5 sm:px-8">
          <SectionHeading id="season-title" eyebrow="The Season Plan" title="Competition Roadmap" intro="September to March, phase by phase, so families know what each month asks of the team." />
          <div className="mt-14">
            <SeasonGantt months={seasonMonths} milestones={ftcMilestones} />
          </div>
        </div>
      </section>

      <section className="px-5 pb-24 sm:px-8 md:pb-32">
        <Reveal className="relative mx-auto max-w-site overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-16 text-center text-white sm:px-12 md:py-20">
          <div className="glow-dark pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(26,91,196,0.55),transparent_65%)]" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mono-label text-brand-secondary">Register for Season 2026-27</span>
            <h2 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-white md:text-6xl">Launch Your FTC Team</h2>
            <p className="mt-5 text-lg leading-relaxed text-white/75">
              Register your team through The Curious Creators ecosystem. We supply mentors, workspaces, equipment
              sponsorships, and complete competition staging support.
            </p>
            <Link to="/contact?program=FTC" className="btn-gold mt-9">
              Register Team <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
