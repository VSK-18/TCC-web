import React from 'react';
import { motion } from 'framer-motion';
import PremiumCard from '../components/PremiumCard';
import { 
  Bot, Cpu, Notebook, Globe, Compass, Landmark, 
  Settings, LineChart, Code, Award, CheckCircle, ArrowRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';

const FTC = () => {
  const pillars = [
    {
      icon: <Settings className="w-6 h-6 text-brand-primary" />,
      title: "Robot Design & CAD",
      desc: "Students design mechanisms using professional industrial-grade CAD software (PTC Onshape or Autodesk Inventor) to run kinematic stress tests before cutting metal structures."
    },
    {
      icon: <Code className="w-6 h-6 text-brand-primary" />,
      title: "Java Programming",
      desc: "Write modular object-oriented Java utilizing Android Studio APIs, configure custom telemetry readouts, and map motor control algorithms."
    },
    {
      icon: <Cpu className="w-6 h-6 text-brand-primary" />,
      title: "Sensor Electronics",
      desc: "Implement REV Robotics Expansion Hubs, integrate encoders, color sensors, distance rangefinders, and custom inertial measurement units (IMUs)."
    },
    {
      icon: <Bot className="w-6 h-6 text-brand-primary" />,
      title: "Autonomous Pathing",
      desc: "Program the robot to navigate the first 30 seconds of match play autonomously using OpenCV vision tracking, odometry, and path planning algorithms."
    },
    {
      icon: <Notebook className="w-6 h-6 text-brand-primary" />,
      title: "Engineering Notebook",
      desc: "A meticulous design log documenting the math, physics, coding changes, and testing iterations. It represents the analytical backbone of the team."
    },
    {
      icon: <Landmark className="w-6 h-6 text-brand-primary" />,
      title: "Judging & Presentation",
      desc: "Students learn to articulate their engineering designs and strategies to a panel of expert judges, building invaluable corporate and presentation skills."
    },
    {
      icon: <Globe className="w-6 h-6 text-brand-primary" />,
      title: "Community Outreach",
      desc: "Promote STEM by organizing local workshops, teaching coding in public schools, and seeking corporate sponsorships for mechanical research."
    },
    {
      icon: <Award className="w-6 h-6 text-brand-gold" />,
      title: "Awards & Judging",
      desc: "Teams compete for top titles including the Inspire Award, Think Award, and Connect Award, honoring excellence in design, community impact, and process."
    }
  ];

  const milestones = [
    { phase: "Phase 1", title: "Team Setup & CAD Modeling", date: "September - October", desc: "Form teams, dissect the game reveal challenge, map initial strategies, and construct the first virtual 3D CAD assemblies." },
    { phase: "Phase 2", title: "Drivetrain Assembly & Basic Code", date: "October - November", desc: "Build standard mechanical drivetrains (Mecanum/Swerve) and implement basic driver control scripts to run track laps." },
    { phase: "Phase 3", title: "Manipulator Assembly & CV Setup", date: "November - December", desc: "Construct claws, linear slides, or intake systems. Integrate computer vision models to detect game pieces." },
    { phase: "Phase 4", title: "Autonomous Pathing & Testing", date: "December - January", desc: "Develop autonomous routines using precise path planning. Practice high-speed match play with driver crew configurations." },
    { phase: "Phase 5", title: "Qualifiers & Championships", date: "January - March", desc: "Deploy robots at regional qualifiers, defend the engineering notebook before judges, and qualify for nationals." }
  ];

  return (
    <div className="relative overflow-x-hidden pt-20 bg-[#FCFCFA] dark:bg-[#1E293B] transition-colors duration-300">
      {/* Blueprint Header */}
      <section className="relative py-20 md:py-32 bg-[#FCFCFA] dark:bg-[#1E293B] blueprint-grid">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            Advanced Robotics Program
          </span>
          <h1 className="font-heading font-extrabold text-4xl md:text-7xl text-brand-dark dark:text-white mt-6 mb-6 tracking-tight leading-none">
            FIRST Tech Challenge <span className="text-brand-primary">(FTC)</span>
          </h1>
          <p className="text-brand-dark/70 dark:text-white/70 text-base md:text-xl max-w-3xl mx-auto leading-relaxed">
            The ultimate competitive robotics program for middle and high school students. Design, build, program, and operate heavy-duty metal robots in an intense alliance format.
          </p>
        </div>
      </section>

      {/* What & Why Section */}
      <section className="py-24 bg-[#FCFCFA] dark:bg-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">The Competition</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-3 mb-6">What is FTC?</h2>
              <p className="text-brand-dark/70 dark:text-white/70 text-sm md:text-base leading-relaxed mb-6">
                FIRST Tech Challenge is an international robotics competition designed for students to learn coding, engineering design processes, business outreach, and presentation strategy. 
              </p>
              <p className="text-brand-dark/70 dark:text-white/70 text-sm md:text-base leading-relaxed">
                Guided by adult mentors, students build metal robots utilizing advanced sensor hubs, programming SDKs, and industrial components to compete in a high-speed game matching alliance strategy.
              </p>
            </div>
            
            <div className="glass-panel dark:bg-[#1E293B]/75 dark:border-white/10 p-8 rounded-premium border border-brand-primary/10 shadow-premium">
              <h3 className="font-heading font-bold text-2xl text-brand-dark dark:text-white">Why Enroll through us?</h3>
              <ul className="flex flex-col gap-4">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-brand-dark/80 dark:text-white/80"><strong>Certified Mentorship:</strong> Direct guidance from FTC alumni and senior hardware engineers.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-brand-dark/80 dark:text-white/80"><strong>Equipped Lab:</strong> Access to metal fabrication machinery, 3D printers, CNC tooling, and REV parts.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-brand-dark/80 dark:text-white/80"><strong>Full Lifecycle Support:</strong> We handle registration, mechanical parts supply, and notebook proofing.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Pillars of Competition */}
      <section className="py-24 bg-brand-gray/30 dark:bg-[#1E293B]/20 border-y border-brand-primary/5 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Core Skills</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-2">Pillars of FTC</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {pillars.map((pil, idx) => (
              <PremiumCard key={idx} className="flex flex-col gap-3">
                <div className="p-3 bg-brand-primary/5 rounded-xl w-fit">{pil.icon}</div>
                <h3 className="font-heading font-semibold text-lg text-brand-dark dark:text-white">{pil.title}</h3>
                <p className="text-brand-dark/60 dark:text-white/60 text-xs leading-relaxed">{pil.desc}</p>
              </PremiumCard>
            ))}
          </div>
        </div>
      </section>

      {/* The Roadmap */}
      <section className="py-24 bg-[#FCFCFA] dark:bg-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">The Season Plan</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-2">Competition Roadmap</h2>
          </div>

          <div className="relative border-l border-brand-primary/20 dark:border-white/20 ml-6 md:ml-24 flex flex-col gap-12">
            {milestones.map((mil, idx) => (
              <div key={idx} className="relative pl-10 md:pl-16 group">
                <div className="absolute -left-[9px] top-2 w-4 h-4 rounded-full border-2 border-brand-primary bg-[#FCFCFA] dark:bg-[#1E293B] group-hover:bg-brand-gold transition-colors" />
                
                <div className="flex flex-col gap-2">
                  <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-primary">{mil.phase}</span>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <h3 className="font-heading font-bold text-xl text-brand-dark dark:text-white">{mil.title}</h3>
                    <span className="text-xs font-semibold text-brand-dark/50 dark:text-white/50 bg-brand-gray dark:bg-white/5 px-3 py-1 rounded-full">{mil.date}</span>
                  </div>
                  <p className="text-brand-dark/60 dark:text-white/60 text-sm leading-relaxed max-w-4xl">{mil.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration CTA */}
      <section className="py-24 bg-brand-dark text-white relative">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-brand-primary rounded-full filter blur-[150px]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center flex flex-col gap-6 items-center">
          <span className="text-xs uppercase tracking-widest text-brand-secondary font-bold font-heading">Register for Season 2026-27</span>
          <h2 className="font-heading font-extrabold text-3xl md:text-5xl">Launch Your FTC Team</h2>
          <p className="text-white/70 text-sm md:text-base leading-relaxed max-w-2xl">
            Register your team through The Curious Creators ecosystem. We supply mentors, workspaces, equipment sponsorships, and complete competition staging support.
          </p>
          <Link
            to="/contact?program=FTC"
            className="mt-4 px-8 py-4 rounded-full bg-brand-secondary text-brand-dark font-heading font-bold hover:bg-brand-secondary/90 transition-all duration-300 flex items-center gap-2"
          >
            Register Team <ArrowRight className="w-4 h-4 text-brand-dark" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default FTC;
