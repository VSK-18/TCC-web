import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useAnimation } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import HeroCanvas from '../components/HeroCanvas';
import PremiumCard from '../components/PremiumCard';
import { 
  Rocket, ArrowRight, BrainCircuit, Globe, Bot, Award, 
  Lightbulb, ShieldCheck, Trophy, Sparkles, GraduationCap, 
  Settings, Zap, FileSpreadsheet, Users
} from 'lucide-react';

// Counter component for stats section
const Counter = ({ value, duration = 2 }) => {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  useEffect(() => {
    if (inView) {
      let start = 0;
      const end = parseInt(value.toString().replace(/,/g, '').replace(/\+/g, ''));
      if (start === end) return;

      let totalMiliseconds = duration * 1000;
      let incrementTime = Math.abs(Math.floor(totalMiliseconds / end));
      
      const timer = setInterval(() => {
        start += 1;
        setCount(start);
        if (start === end) clearInterval(timer);
      }, incrementTime || 15);

      return () => clearInterval(timer);
    }
  }, [inView, value, duration]);

  const hasPlus = value.toString().includes('+');

  return (
    <span ref={ref} className="font-heading font-bold text-4xl md:text-5xl text-brand-primary">
      {count.toLocaleString()}{hasPlus ? '+' : ''}
    </span>
  );
};

const Home = () => {
  const [activeProgramTab, setActiveProgramTab] = useState('All');

  const philosophyItems = [
    { step: "01", text: "Curiosity leads to exploration.", bg: "rgba(37, 99, 235, 0.03)" },
    { step: "02", text: "Exploration leads to creativity.", bg: "rgba(96, 165, 250, 0.03)" },
    { step: "03", text: "Creativity leads to innovation.", bg: "rgba(201, 162, 39, 0.03)" },
    { step: "04", text: "Innovation changes the world.", bg: "rgba(30, 41, 59, 0.03)" }
  ];

  const whyChooseUs = [
    { icon: <Zap className="w-8 h-8 text-brand-primary" />, title: "Hands-on Learning", desc: "Ditch the textbooks. Students build, wire, code, and test real physical components from day one." },
    { icon: <FileSpreadsheet className="w-8 h-8 text-brand-primary" />, title: "Project Based Education", desc: "Every module culminates in a functional prototype, matching theoretical principles with physical results." },
    { icon: <Bot className="w-8 h-8 text-brand-primary" />, title: "AI & Robotics", desc: "Work directly with computer vision, machine learning models, and advanced industrial robot designs." },
    { icon: <BrainCircuit className="w-8 h-8 text-brand-primary" />, title: "Engineering Mindset", desc: "Teach children structural analysis, electronics, modular programming, and rigorous scientific failure testing." },
    { icon: <Trophy className="w-8 h-8 text-brand-primary" />, title: "Competition Ready", desc: "We mentor championship-grade teams for global competitions including FIRST, WRO, and Robocon." },
    { icon: <Sparkles className="w-8 h-8 text-brand-gold" />, title: "Innovation Culture", desc: "We cultivate entrepreneurship, presentation skillsets, and creative patentable design processes." }
  ];

  const programs = [
    { title: "STEM Explorer", category: "Core", desc: "A foundational laboratory introducing elementary schoolers to physics, electronics, and design grids." },
    { title: "Robotics Engineering", category: "Robotics", desc: "Build mechanical drivetrains, servo controllers, and multi-sensor autonomous rovers." },
    { title: "Artificial Intelligence", category: "Software", desc: "Introduction to neural networks, speech recognition, and autonomous logic decision systems." },
    { title: "Coding Lab", category: "Software", desc: "Learn algorithmic thinking, Python scripting, embedded programming, and game layouts." },
    { title: "Electronics Lab", category: "Hardware", desc: "Circuit boards, microcontrollers, IoT hardware, and custom sensor network integrations." },
    { title: "CAD & 3D Design", category: "Hardware", desc: "Master industrial modeling software, digital product stress tests, and high-fidelity 3D printing." },
    { title: "Design Thinking", category: "Core", desc: "Solve real-world challenges using design thinking blueprints, user flows, and fast prototyping." },
    { title: "Competitive Robotics Club", category: "Robotics", desc: "High-level strategy, advanced autonomous pathing, and hardware optimization for global stages." },
    { title: "Summer/Winter Camps", category: "Camps", desc: "Immersive 14-day bootcamps building and launching mini weather balloons or racing carts." },
    { title: "Weekend Innovation Club", category: "Camps", desc: "Weekly meetup for hobbyist student developers to co-work, share ideas, and prototype products." }
  ];

  const programTabs = ['All', 'Core', 'Robotics', 'Hardware', 'Software', 'Camps'];

  const filteredPrograms = activeProgramTab === 'All' 
    ? programs 
    : programs.filter(p => p.category === activeProgramTab);

  const competitions = [
    { year: "FLL", title: "FIRST LEGO League", desc: "Elementary and middle school team challenge merging modular construction and robot path coding." },
    { year: "FTC", title: "FIRST Tech Challenge", desc: "High-performance metal robots, Android Java programming, custom hardware build, and complex outreach plans." },
    { year: "WRO", title: "World Robot Olympiad", desc: "Prestigious global robotics challenges demanding extreme precision, speed, and hardware optimization." },
    { year: "Robocon", title: "DD Robocon", desc: "National collegiate engineering challenges testing heavy-duty automated systems and coordinate path routing." },
    { year: "Hack", title: "STEM Hackathons", desc: "24-hour sprint events building software-hardware answers for global climate and space problems." }
  ];

  const journeySteps = [
    { label: "Be Curious", desc: "Identify a real-world friction point." },
    { label: "Learn", desc: "Acquire the relevant CAD, coding, or electronic skills." },
    { label: "Build", desc: "Design and assemble the physical prototype." },
    { label: "Experiment", desc: "Stress test and optimize code variables." },
    { label: "Challenge", desc: "Pitch the invention to mentor panels." },
    { label: "Compete", desc: "Register and deploy platforms in local and global arenas." },
    { label: "Innovate", desc: "Secure patent support and design iterations." },
    { label: "Lead", desc: "Guide junior creators as a peer mentor." }
  ];

  const stats = [
    { value: "5,000+", label: "Students Trained" },
    { value: "45+", label: "Partner Schools" },
    { value: "1,200+", label: "Projects Completed" },
    { value: "850+", label: "Robots Built" },
    { value: "35+", label: "National Awards" },
    { value: "50+", label: "Elite Mentors" }
  ];

  const schoolBenefits = [
    { title: "Innovation Labs", desc: "Complete turnkey design, tooling, and sensor setup for custom campus innovation chambers." },
    { title: "Teacher Training", desc: "Structured professional development workshops on STEM tools, robotics platforms, and grading rubrics." },
    { title: "STEM/AI Curriculum", desc: "Fully mapped academic syllabus aligning with modern national and international education boards." },
    { title: "Annual Competition Support", desc: "Dedicated coaches stationed to support campus teams for FLL, FTC, and state exhibitions." },
    { title: "Innovation Festivals", desc: "End-of-year public exhibitions displaying student blueprints to parents, investors, and local media." }
  ];

  return (
    <div className="relative overflow-x-hidden pt-20 bg-[#FCFCFA] dark:bg-[#1E293B] transition-colors duration-300">
      {/* 1. HERO SECTION */}
      <section className="relative h-[95vh] flex items-center justify-center bg-[#FCFCFA] dark:bg-[#1E293B] overflow-hidden blueprint-grid">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <HeroCanvas />

        {/* Glowing Background Blob */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-brand-primary/5 filter blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex justify-center mb-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary font-heading text-xs font-semibold uppercase tracking-wider">
              <Rocket className="w-3.5 h-3.5" /> Premium STEM Ecosystem
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="font-heading font-extrabold text-5xl md:text-8xl tracking-tight text-brand-dark dark:text-white mb-6"
          >
            Build the <span className="text-brand-primary">Future.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="font-sans text-lg md:text-xl text-brand-dark/70 dark:text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            At The Curious Creators, every challenge begins with curiosity, every idea becomes a creation, and every student becomes an innovator.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#programs"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-brand-primary text-white font-heading font-semibold hover:bg-brand-primary/95 shadow-premium hover:shadow-premium-hover transition-all duration-300 flex items-center justify-center gap-2"
            >
              Explore Programs <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/contact"
              className="w-full sm:w-auto px-8 py-4 rounded-full border border-brand-dark/10 dark:border-white/10 hover:border-brand-primary/30 dark:hover:border-brand-primary/30 bg-transparent text-brand-dark dark:text-white font-heading font-semibold transition-all duration-300 flex items-center justify-center"
            >
              Partner With Us
            </Link>
          </motion.div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
            <span className="text-xs tracking-widest text-brand-dark/40 dark:text-white/40 font-heading font-semibold uppercase">Scroll to Discover</span>
            <div className="w-[20px] h-[34px] rounded-full border-2 border-brand-dark/20 dark:border-white/20 flex justify-center p-1">
              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-1.5 h-1.5 rounded-full bg-brand-primary" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. PHILOSOPHY SECTION */}
      <section className="py-24 bg-[#FCFCFA] dark:bg-[#1E293B] border-y border-brand-primary/5 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Title / Description */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Our Philosophy</span>
              <h2 className="font-heading font-extrabold text-4xl md:text-6xl text-brand-dark dark:text-white leading-tight">
                Be <span className="text-brand-primary">Curious.</span>
              </h2>
              <p className="text-brand-dark/70 dark:text-white/70 text-base leading-relaxed">
                Innovation doesn't happen in a vacuum. It starts with the freedom to wonder, the courage to explore, and the tools to engineer.
              </p>
            </div>

            {/* Steps Container */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {philosophyItems.map((item, idx) => (
                <div 
                  key={idx} 
                  className="glass-panel dark:bg-[#1E293B]/75 dark:border-white/10 p-8 rounded-premium border border-brand-primary/5 dark:border-white/5 flex flex-col gap-4 shadow-premium hover:border-brand-primary/20 dark:hover:border-brand-primary/40 transition-all duration-300"
                >
                  <span className="font-heading font-bold text-2xl text-brand-primary/30">{item.step}</span>
                  <p className="font-heading font-semibold text-lg text-brand-dark dark:text-white leading-snug">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="py-24 bg-brand-gray/50 dark:bg-[#1E293B]/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Core Values</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-3 mb-4">Why The Curious Creators?</h2>
            <p className="text-brand-dark/60 dark:text-white/60">An environment engineered for creative problem-solvers, builders, and future technology leaders.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {whyChooseUs.map((card, index) => (
              <PremiumCard key={index} className="flex flex-col gap-4">
                <div className="p-3 bg-brand-primary/5 rounded-xl w-fit">{card.icon}</div>
                <h3 className="font-heading font-semibold text-xl text-brand-dark dark:text-white">{card.title}</h3>
                <p className="text-brand-dark/70 dark:text-white/70 text-sm leading-relaxed">{card.desc}</p>
              </PremiumCard>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PROGRAMS */}
      <section id="programs" className="py-24 bg-[#FCFCFA] dark:bg-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12">
            <div>
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Syllabus</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-2">Innovation Labs</h2>
            </div>
            {/* Horizontal Filter Tabs */}
            <div className="flex flex-wrap gap-2 mt-6 md:mt-0">
              {programTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveProgramTab(tab)}
                  className={`px-4 py-2 rounded-full font-heading text-xs font-semibold transition-all duration-300 ${
                    activeProgramTab === tab 
                      ? 'bg-brand-primary text-white shadow-premium' 
                      : 'bg-brand-primary/5 dark:bg-white/5 text-brand-dark/70 dark:text-white/70 hover:bg-brand-primary/10 dark:hover:bg-white/10'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPrograms.map((prog, index) => (
              <PremiumCard key={index} className="flex flex-col justify-between h-[250px]">
                <div className="flex flex-col gap-3">
                  <span className="text-xs uppercase tracking-wider text-brand-primary font-bold font-heading px-2.5 py-0.5 rounded-full bg-brand-primary/5 w-fit">
                    {prog.category}
                  </span>
                  <h3 className="font-heading font-semibold text-lg text-brand-dark dark:text-white">{prog.title}</h3>
                  <p className="text-brand-dark/60 dark:text-white/60 text-xs leading-relaxed">{prog.desc}</p>
                </div>
                <Link 
                  to="/contact" 
                  className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary group-hover:text-brand-gold transition-colors font-heading"
                >
                  Register Interest <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </PremiumCard>
            ))}
          </div>
        </div>
      </section>

      {/* 5. COMPETITIONS TIMELINE */}
      <section className="py-24 bg-brand-gray/30 dark:bg-[#1E293B]/20 border-y border-brand-primary/5 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Championships</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-2 mb-4">Competitions Calendar</h2>
            <p className="text-brand-dark/60 dark:text-white/60">We prepare students to take stage at major national and international technological robotics arenas.</p>
          </div>

          {/* Timeline */}
          <div className="relative border-l-2 border-brand-primary/10 ml-4 md:ml-12 flex flex-col gap-12">
            {competitions.map((comp, idx) => (
              <div key={idx} className="relative pl-8 md:pl-12 group">
                {/* Timeline node */}
                <div className="absolute -left-[11px] top-1.5 w-5 h-5 rounded-full border-4 border-brand-primary bg-[#FCFCFA] dark:bg-[#1E293B] group-hover:border-brand-gold transition-colors duration-300" />
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-3 font-heading font-bold text-2xl text-brand-primary">
                    {comp.year}
                  </div>
                  <div className="md:col-span-9 glass-panel dark:bg-[#1E293B]/75 dark:border-white/10 p-6 rounded-premium border border-brand-primary/5 dark:border-white/5 shadow-premium hover:shadow-premium-hover transition-all duration-300">
                    <h3 className="font-heading font-semibold text-xl text-brand-dark dark:text-white mb-2">{comp.title}</h3>
                    <p className="text-brand-dark/70 dark:text-white/70 text-sm leading-relaxed">{comp.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. LEARNING JOURNEY ROADMAP */}
      <section className="py-24 bg-[#FCFCFA] dark:bg-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Roadmap</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white mt-2 mb-4">The Student Journey</h2>
            <p className="text-brand-dark/60 dark:text-white/60">From initial curiosity to leadership in research labs and global competition networks.</p>
          </div>

          {/* Grid Layout of steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {journeySteps.map((step, idx) => (
              <div 
                key={idx} 
                className="relative bg-brand-gray/20 dark:bg-white/5 border border-brand-primary/5 dark:border-white/5 p-6 rounded-premium flex flex-col gap-3 group hover:border-brand-primary/30 dark:hover:border-brand-primary/50 transition-all duration-300"
              >
                <div className="font-heading font-bold text-3xl text-brand-primary/20 group-hover:text-brand-primary/40 transition-colors">
                  0{idx + 1}
                </div>
                <h4 className="font-heading font-semibold text-lg text-brand-dark dark:text-white">{step.label}</h4>
                <p className="text-brand-dark/60 dark:text-white/60 text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. STATS */}
      <section className="py-20 bg-brand-dark text-white relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 text-center">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col gap-2">
              <Counter value={stat.value} />
              <span className="text-white/60 text-xs font-semibold tracking-wider font-heading uppercase">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 8. SCHOOL PARTNERS */}
      <section className="py-24 bg-[#FCFCFA] dark:bg-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Benefits detail */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">For Institutes</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark dark:text-white leading-tight">
                Empower Your Campus With High-Tier STEM Labs
              </h2>
              <p className="text-brand-dark/70 dark:text-white/70 text-base leading-relaxed">
                We design and integrate comprehensive STEM environments that align with international standards. We supply components, setup benches, configure software, and station expert mentors.
              </p>
              <Link
                to="/contact"
                className="w-fit px-8 py-4 rounded-full bg-brand-primary text-white font-heading font-semibold hover:bg-brand-primary/95 shadow-premium hover:shadow-premium-hover transition-all duration-300"
              >
                Book a Meeting
              </Link>
            </div>

            {/* List of benefits */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              {schoolBenefits.map((ben, idx) => (
                <div 
                  key={idx} 
                  className="flex gap-4 p-5 rounded-premium bg-brand-gray/30 dark:bg-white/5 border border-brand-primary/5 dark:border-white/5 hover:border-brand-primary/20 transition-all duration-300"
                >
                  <div className="text-brand-primary shrink-0 mt-1">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-semibold text-base text-brand-dark dark:text-white mb-1">{ben.title}</h4>
                    <p className="text-brand-dark/60 dark:text-white/60 text-xs leading-relaxed">{ben.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
