import React from 'react';
import { motion } from 'framer-motion';
import PremiumCard from '../components/PremiumCard';
import { Heart, Compass, Target, Star, Shield, Users, Landmark } from 'lucide-react';

const About = () => {
  const values = [
    { icon: <Compass className="w-6 h-6 text-brand-primary" />, title: "Curiosity First", desc: "We believe the highest educational virtue is asking 'Why?'. We foster active inquiry over simple memorization." },
    { icon: <Shield className="w-6 h-6 text-brand-primary" />, title: "Integrity in Design", desc: "True innovators build things that last. We instill high engineering benchmarks and logical reasoning." },
    { icon: <Heart className="w-6 h-6 text-brand-primary" />, title: "Failure as a Metric", desc: "In engineering, failure is simply diagnostic data. We teach students to embrace errors and iterate forward." },
    { icon: <Users className="w-6 h-6 text-brand-primary" />, title: "Collaboration", desc: "No great machine is built by a single person. We teach collaborative code commits and drivetrain team assemblies." }
  ];

  const storyMilestones = [
    { year: "2021", title: "The Spark", desc: "Started as a small 10-student robotics group in Bangalore, Bangalore’s first community hardware sandbox." },
    { year: "2022", title: "Into Campus Labs", desc: "Designed and built our first 3 campus innovation chambers, implementing hands-on STEM curriculum." },
    { year: "2023", title: "National Champions", desc: "Mentored 4 teams entering the FTC regional qualifiers, bagging critical Inspire and Design awards." },
    { year: "2024", title: "AI Syllabus Integration", desc: "Introduced computer vision, OpenCV, and autonomous flight controller algorithms into core courses." },
    { year: "2026", title: "The Innovation Ecosystem", desc: "Mentoring over 5,000 students globally, partnering with elite schools to engineer futures." }
  ];

  return (
    <div className="relative overflow-x-hidden pt-20">
      {/* 1. HERO HEADER */}
      <section className="relative py-20 md:py-32 bg-[#FCFCFA] blueprint-grid">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            Our Journey
          </span>
          <h1 className="font-heading font-extrabold text-4xl md:text-7xl text-brand-dark mt-6 mb-6 tracking-tight leading-none">
            Empowering Future <span className="text-brand-primary">Innovators.</span>
          </h1>
          <p className="text-brand-dark/70 text-base md:text-xl max-w-3xl mx-auto leading-relaxed">
            We are not a tuition class or a coaching institute. We are a premier engineering playground where curious minds build functional technologies.
          </p>
        </div>
      </section>

      {/* 2. STORY SECTION */}
      <section className="py-24 bg-[#FCFCFA]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Our Origin</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark leading-tight">
                From a Hobbyist Club to a Premium Tech Lab
              </h2>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                The Curious Creators was founded by a collective of robotics alumni and software engineers who noticed a massive gap in standard schooling. Children learned about electricity on paper, but never soldered a circuit. They memorized algorithms, but never wrote controller scripts.
              </p>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                We designed an environment containing 3D printers, oscilloscope benches, metal components, and AI algorithms. Here, children become creators.
              </p>
            </div>
            
            <div className="lg:col-span-6 grid grid-cols-1 gap-6">
              {/* Mission Card */}
              <div className="glass-panel p-8 rounded-premium border border-brand-primary/10 flex gap-4 shadow-premium">
                <Target className="w-10 h-10 text-brand-primary shrink-0" />
                <div>
                  <h3 className="font-heading font-bold text-xl text-brand-dark mb-2">Our Mission</h3>
                  <p className="text-brand-dark/70 text-sm leading-relaxed">
                    Empowering the next generation of innovators through hands-on STEM Education, Robotics, Artificial Intelligence, Engineering, Design Thinking, and Competitive Robotics.
                  </p>
                </div>
              </div>

              {/* Vision Card */}
              <div className="glass-panel p-8 rounded-premium border border-brand-primary/10 flex gap-4 shadow-premium">
                <Star className="w-10 h-10 text-brand-gold shrink-0 animate-pulse" />
                <div>
                  <h3 className="font-heading font-bold text-xl text-brand-dark mb-2">Our Vision</h3>
                  <p className="text-brand-dark/70 text-sm leading-relaxed">
                    To inspire every child to become an engineer, innovator, creator, entrepreneur, and problem solver.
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
                    <h4 className="font-heading font-bold text-brand-dark">Vikram S. Kanth</h4>
                    <p className="text-xs text-brand-dark/50 uppercase tracking-widest font-heading font-semibold">Founder, Curious Creators</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Detail */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">leadership</span>
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark leading-tight">
                Meet the Founder
              </h2>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                <strong>Vikram S. Kanth</strong> is an industrial robotics engineer with a passion for STEM education. Having built autonomous manufacturing setups for aerospace firms, Vikram saw that the foundation of critical thinking is laid in young minds.
              </p>
              <blockquote className="border-l-4 border-brand-primary pl-6 italic text-brand-dark/80 text-lg my-2 font-heading">
                "We don't teach children how to build robots. We teach children to see problems as opportunities to build solutions."
              </blockquote>
              <p className="text-brand-dark/70 text-sm md:text-base leading-relaxed">
                Under his steering, The Curious Creators has grown from a neighborhood sandbox to a premier STEM institution catering to top schools, fostering national-grade robot builders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CORE VALUES */}
      <section className="py-24 bg-[#FCFCFA]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading">Operating Code</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark mt-2 mb-4">Our Core Values</h2>
            <p className="text-brand-dark/60">The principles guiding our coaches, curriculum design, and laboratory culture.</p>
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
