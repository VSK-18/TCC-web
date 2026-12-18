import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Camera, Layers, Plus } from 'lucide-react';

const Gallery = () => {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  // High-fidelity fallback items for when the DB is initially empty
  const defaultItems = [
    {
      _id: 'd1',
      imageUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%232563EB" opacity="0.04"/><circle cx="200" cy="150" r="60" stroke="%232563EB" stroke-width="2" fill="none" opacity="0.2"/><path d="M120,150 L280,150 M200,70 L200,230" stroke="%232563EB" stroke-width="1.5" stroke-dasharray="4" opacity="0.2"/><text x="50%" y="50%" font-family="Sora" font-size="16" fill="%231E293B" font-weight="bold" text-anchor="middle">Chassis CAD Draft</text><text x="50%" y="58%" font-family="Inter" font-size="11" fill="%232563EB" text-anchor="middle">Category: Robotics</text></svg>',
      caption: 'CAD mechanical drivetrain layout constructed by high-school builders.',
      category: 'Robotics'
    },
    {
      _id: 'd2',
      imageUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500"><rect width="100%" height="100%" fill="%23C9A227" opacity="0.04"/><circle cx="200" cy="250" r="80" stroke="%23C9A227" stroke-width="2" fill="none" opacity="0.2"/><path d="M200,100 L200,400 M100,250 L300,250" stroke="%23C9A227" stroke-width="1" opacity="0.2"/><text x="50%" y="50%" font-family="Sora" font-size="16" fill="%231E293B" font-weight="bold" text-anchor="middle">FTC Robotics Arena</text><text x="50%" y="54%" font-family="Inter" font-size="11" fill="%23C9A227" text-anchor="middle">Category: Exhibitions</text></svg>',
      caption: 'Full-court robot drive tests on high-traction playgrids.',
      category: 'Exhibitions'
    },
    {
      _id: 'd3',
      imageUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="320" viewBox="0 0 400 320"><rect width="100%" height="100%" fill="%232563EB" opacity="0.04"/><rect x="80" y="80" width="240" height="160" rx="10" stroke="%232563EB" stroke-width="2" fill="none" opacity="0.2"/><text x="50%" y="50%" font-family="Sora" font-size="16" fill="%231E293B" font-weight="bold" text-anchor="middle">IoT Solder Station</text><text x="50%" y="58%" font-family="Inter" font-size="11" fill="%232563EB" text-anchor="middle">Category: Camps</text></svg>',
      caption: 'Solder bench testing customized ESP32 telemetry nodes.',
      category: 'Camps'
    },
    {
      _id: 'd4',
      imageUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="420" viewBox="0 0 400 420"><rect width="100%" height="100%" fill="%231E293B" opacity="0.04"/><circle cx="200" cy="210" r="100" stroke="%231E293B" stroke-width="1" fill="none" opacity="0.1"/><text x="50%" y="50%" font-family="Sora" font-size="16" fill="%231E293B" font-weight="bold" text-anchor="middle">OpenCV Navigation</text><text x="50%" y="56%" font-family="Inter" font-size="11" fill="%231E293B" text-anchor="middle">Category: Robotics</text></svg>',
      caption: 'Neural network vision models tracking path coordinate coordinates.',
      category: 'Robotics'
    },
    {
      _id: 'd5',
      imageUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%232563EB" opacity="0.04"/><path d="M100,50 L300,250 M100,250 L300,50" stroke="%232563EB" stroke-width="1.5" opacity="0.15"/><text x="50%" y="50%" font-family="Sora" font-size="16" fill="%231E293B" font-weight="bold" text-anchor="middle">3D Print Laboratory</text><text x="50%" y="58%" font-family="Inter" font-size="11" fill="%232563EB" text-anchor="middle">Category: Camps</text></svg>',
      caption: 'Custom polycarbonate gear fabrication via precise thermal nozzle runs.',
      category: 'Camps'
    },
    {
      _id: 'd6',
      imageUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="480" viewBox="0 0 400 480"><rect width="100%" height="100%" fill="%23C9A227" opacity="0.04"/><polygon points="200,80 320,380 80,380" stroke="%23C9A227" stroke-width="1.5" fill="none" opacity="0.2"/><text x="50%" y="50%" font-family="Sora" font-size="16" fill="%231E293B" font-weight="bold" text-anchor="middle">Annual Innovation Fest</text><text x="50%" y="55%" font-family="Inter" font-size="11" fill="%23C9A227" text-anchor="middle">Category: Exhibitions</text></svg>',
      caption: 'Exhibition of modular weather station rigs built by young inventors.',
      category: 'Exhibitions'
    }
  ];

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/gallery');
      if (res.data && res.data.length > 0) {
        setItems(res.data);
      } else {
        setItems(defaultItems);
      }
    } catch (error) {
      console.error('Error fetching gallery:', error);
      setItems(defaultItems); // Fallback on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const categories = ['All', 'Robotics', 'Camps', 'Exhibitions'];

  const filteredItems = category === 'All' 
    ? items 
    : items.filter(item => item.category === category);

  return (
    <div className="relative overflow-x-hidden pt-20">
      {/* Header */}
      <section className="relative py-20 bg-[#FCFCFA] blueprint-grid border-b border-brand-primary/5">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10 flex flex-col items-center gap-4">
          <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            Showcase
          </span>
          <h1 className="font-heading font-extrabold text-4xl md:text-6xl text-brand-dark tracking-tight">
            Innovation <span className="text-brand-primary">Gallery</span>
          </h1>
          <p className="text-brand-dark/70 text-sm md:text-base max-w-2xl leading-relaxed">
            A visual documentation of actual student prototypes, hardware builds, and national tournaments. Real parts, real designs.
          </p>

          {/* Filtering */}
          <div className="flex flex-wrap gap-2 justify-center mt-6">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full font-heading text-xs font-semibold transition-all duration-300 ${
                  category === cat 
                    ? 'bg-brand-primary text-white shadow-premium' 
                    : 'bg-brand-primary/5 text-brand-dark/70 hover:bg-brand-primary/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grid Container */}
      <section className="py-16 bg-[#FCFCFA] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
              <AnimatePresence>
                {filteredItems.map(item => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    key={item._id}
                    className="break-inside-avoid glass-panel rounded-premium overflow-hidden border border-brand-primary/10 hover:border-brand-primary/30 transition-all duration-300 relative group shadow-premium hover:shadow-premium-hover cursor-pointer"
                  >
                    <img 
                      src={item.imageUrl} 
                      alt={item.caption} 
                      className="w-full h-auto object-cover max-h-[500px] transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    
                    {/* Hover detail block */}
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                      <span className="text-[10px] font-heading font-extrabold uppercase tracking-widest text-brand-secondary bg-brand-secondary/15 px-2 py-0.5 rounded-full w-fit mb-2.5">
                        {item.category}
                      </span>
                      <p className="text-white text-sm font-medium leading-relaxed font-sans">{item.caption}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Gallery;
