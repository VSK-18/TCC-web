import React from 'react';
import { motion } from 'framer-motion';
import PremiumCard from '../components/PremiumCard';
import { Heart, Compass, Target, Star, Shield, Users, Landmark } from 'lucide-react';

const About = () => {
  const values = [
    { 
      icon: <Compass className="w-6 h-6 text-brand-primary" />, 
      title: "Curiosity First", 
      desc: "We encourage students to ask why, question assumptions and explore beyond the obvious." 
    },
    { 
      icon: <Shield className="w-6 h-6 text-brand-primary" />, 
      title: "Build to Learn", 
      desc: "Real understanding comes from turning concepts into working prototypes, experiments and machines." 
    },
    { 
      icon: <Heart className="w-6 h-6 text-brand-primary" />, 
      title: "Failure is Data", 
      desc: "Failures are part of engineering. We use them to test assumptions, improve designs and iterate." 
    },
    { 
      icon: <Users className="w-6 h-6 text-brand-primary" />, 
      title: "Create Together", 
      desc: "Great ideas grow through collaboration. We encourage teamwork, knowledge sharing and collective problem solving." 
    }
  ];

  const storyMilestones = [
    { 
      year: "Phase 01", 
      title: "The Beginning", 
      desc: "Curious Creators began with a focus on robotics, engineering and the belief that students should learn by building real technology." 
    },
    { 
      year: "Phase 02", 
      title: "Robotics & Competitive Engineering", 
      desc: "Expanded into hands-on robotics development, competitive robotics and advanced engineering projects." 
    },
    { 
      year: "Phase 03", 
      title: "Beyond Robotics", 
      desc: "Expanded into Artificial Intelligence, embedded systems, autonomous robotics, software and interdisciplinary technology projects." 
    },
    { 
      year: "Phase 04", 
      title: "Building the Creator Ecosystem", 
      desc: "Developing a platform where students can learn, experiment, build projects, participate in robotics and explore emerging technologies." 
    }
  ];

  return (
    <div className="relative overflow-x-hidden pt-20">
      {/* 1. HERO HEADER */}
      <section className="relative py-20 md:py-32 bg-[#FCFCFA] blueprint-grid">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            OUR JOURNEY
          </span>
          <h1 className="font-heading font-extrabold text-4xl md:text-7xl text-brand-dark mt-6 mb-6 tracking-tight leading-none">
            Empowering Curious Minds to <span className="text-brand-primary">Build the Future.</span>
          </h1>
          <p className="text-brand-dark/70 text-base md:text-xl max-w-3xl mx-auto leading-relaxed">
            We are a hands-on STEM and technology initiative where students explore robotics, artificial intelligence, engineering and design by building real-world solutions.
          </p>
        </div>
      </section>

      {/* 2. STORY SECTION */}
      <section className="py-24 bg-[#FCFCFA]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">OUR ORIGIN</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark leading-tight">
                From Curiosity to Real-World Creation
              </h2>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                The Curious Creators was born from a simple belief: students learn technology best when they are given the opportunity to build it. Our journey is rooted in robotics, engineering, artificial intelligence and hands-on experimentation.
              </p>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                Instead of limiting learning to textbooks and predefined experiments, we create an environment where students can design, prototype, program, test, fail, iterate and build functional technology.
              </p>
            </div>
            
            <div className="lg:col-span-6 grid grid-cols-1 gap-6">
              {/* Mission Card */}
              <div className="glass-panel p-8 rounded-premium border border-brand-primary/10 flex gap-4 shadow-premium">
                <Target className="w-10 h-10 text-brand-primary shrink-0" />
                <div>
                  <h3 className="font-heading font-bold text-xl text-brand-dark mb-2">Our Mission</h3>
                  <p className="text-brand-dark/70 text-sm leading-relaxed">
                    To empower the next generation of creators through hands-on STEM education, Robotics, Artificial Intelligence, Engineering, Design Thinking and real-world problem solving.
                  </p>
                </div>
              </div>

              {/* Vision Card */}
              <div className="glass-panel p-8 rounded-premium border border-brand-primary/10 flex gap-4 shadow-premium">
                <Star className="w-10 h-10 text-brand-gold shrink-0 animate-pulse" />
                <div>
                  <h3 className="font-heading font-bold text-xl text-brand-dark mb-2">Our Vision</h3>
                  <p className="text-brand-dark/70 text-sm leading-relaxed">
                    To build a generation of curious, confident and technically capable creators who can identify problems, design solutions and turn ideas into reality.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MEET THE FOUNDER */}
      <section className="py-24 bg-brand-gray/30 border-y border-brand-primary/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Image Placeholder Frame */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="w-[300px] h-[380px] rounded-premium bg-gradient-to-br from-brand-primary/20 to-brand-gold/20 border border-brand-primary/10 p-2 flex items-center justify-center shadow-premium relative overflow-hidden">
                <div className="absolute inset-0 blueprint-grid" />
                <div className="relative text-center p-6 flex flex-col items-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-brand-primary/10 flex items-center justify-center border border-brand-primary/20">
                    <Landmark className="w-10 h-10 text-brand-primary" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-brand-dark">Vardhan Khinvasara</h4>
                    <p className="text-xs text-brand-dark/50 uppercase tracking-widest font-heading font-semibold">FOUNDER, THE CURIOUS CREATORS</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Detail */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">LEADERSHIP</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark leading-tight">
                Meet the Founder
              </h2>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                Vardhan Khinvasara is an engineering and robotics enthusiast focused on building practical technology and creating opportunities for students to experience engineering beyond the classroom. His work spans robotics, autonomous systems, artificial intelligence, embedded systems, software and technology-driven education.
              </p>
              <blockquote className="border-l-4 border-brand-primary pl-6 italic text-brand-dark/80 text-lg my-2 font-heading">
                "We don't just teach technology. We create an environment where students learn to build it."
              </blockquote>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                Through Curious Creators, the goal is to bridge the gap between learning concepts and actually building with them — giving students the tools, mentorship and environment to experiment, engineer and create.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CORE VALUES */}
      <section className="py-24 bg-[#FCFCFA]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">OPERATING CODE</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark mt-2 mb-4">Our Core Values</h2>
            <p className="text-brand-dark/60">The principles that guide how we learn, build, teach and create.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((val, idx) => (
              <PremiumCard key={idx} className="flex flex-col gap-3">
                <div className="p-3 bg-brand-primary/5 rounded-xl w-fit">{val.icon}</div>
                <h3 className="font-heading font-semibold text-lg text-brand-dark">{val.title}</h3>
                <p className="text-brand-dark/60 text-xs leading-relaxed">{val.desc}</p>
              </PremiumCard>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TIMELINE HISTORICAL */}
      <section className="py-24 bg-brand-gray/30 border-t border-brand-primary/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Timeline</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark mt-2">Evolution of Brand</h2>
          </div>

          <div className="relative border-l border-brand-primary/20 ml-6 md:ml-24 flex flex-col gap-12">
            {storyMilestones.map((mil, idx) => (
              <div key={idx} className="relative pl-10 md:pl-16 group">
                <div className="absolute -left-[9px] top-2 w-4 h-4 rounded-full border-2 border-brand-primary bg-[#FCFCFA] group-hover:bg-brand-gold transition-colors" />
                
                <div className="flex flex-col gap-2">
                  <span className="font-heading font-extrabold text-2xl text-brand-primary">{mil.year}</span>
                  <h3 className="font-heading font-bold text-xl text-brand-dark">{mil.title}</h3>
                  <p className="text-brand-dark/60 text-sm leading-relaxed max-w-4xl">{mil.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
