import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PremiumCard from '../components/PremiumCard';
import { Calendar, User, ArrowRight, Search, Tag } from 'lucide-react';
import { defaultBlogs } from '../data/defaultBlogs';

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTag, setActiveTag] = useState('');
  const [loading, setLoading] = useState(true);

  const categoryMap = {
    'Build Logs': 'Build & Stories',
    'Young Creator Stories': 'Build & Stories',
    'How It Works': 'How It Works',
    'STEM Experiments': 'STEM Experiments',
    'AI for Beginners': 'AI & Robotics 101',
    'Robotics 101': 'AI & Robotics 101',
    'Tech Careers': 'Tech Careers',
    'Competition Diaries': 'Competition Diaries',
    'Project Ideas': 'Project Ideas',
    'Creator Toolkit': 'Project Ideas',
  };

  const allTags = [...new Set(defaultBlogs.flatMap((blog) => blog.tags))];
  const allCategories = [...new Set(defaultBlogs.map((blog) => categoryMap[blog.category] || blog.category))];

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      let url = '/api/blogs';
      const params = {};
      if (search) params.search = search;
      const res = await axios.get(url, { params });
      if (res.data && res.data.length > 0) {
        setBlogs(res.data);
      } else {
        // Apply category mapping to default blogs
        const mappedBlogs = defaultBlogs.map(b => ({
          ...b,
          category: categoryMap[b.category] || b.category,
        }));
        let mockFiltered = mappedBlogs;
        if (search) {
          mockFiltered = mockFiltered.filter(b => 
            b.title.toLowerCase().includes(search.toLowerCase()) || 
            b.excerpt.toLowerCase().includes(search.toLowerCase())
          );
        }

        if (activeCategory && activeCategory !== 'All') {
          mockFiltered = mockFiltered.filter(b => b.category === activeCategory);
        }
        if (activeTag) {
          mockFiltered = mockFiltered.filter(b => b.tags.includes(activeTag));
        }
        setBlogs(mockFiltered);
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setBlogs(defaultBlogs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [search, activeCategory, activeTag]);

  return (
    <div className="relative overflow-x-hidden pt-20">
      <section className="relative py-20 bg-[#FCFCFA] blueprint-grid border-b border-brand-primary/5">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10 flex flex-col items-center gap-4">
          <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            Insights
          </span>
          <h1 className="font-heading font-extrabold text-4xl md:text-6xl text-brand-dark tracking-tight">
            The Curious <span className="text-brand-primary">Journal</span>
          </h1>
          <div className="text-brand-dark/70 text-sm md:text-base max-w-2xl leading-relaxed space-y-4">
            <p>Digital Twin for Robotics: Developed a digital‑twin framework for simulating and monitoring robotic systems, enabling real-time visualization, system analysis, and testing in a virtual environment before deployment.</p>
            <p>AR‑Based Human–Robot Interaction System: Developed an AR‑enabled system for improved human‑robot interaction using AR markers for localization and landmark identification, object/goal visualization, and intuitive interaction between humans and robots.</p>
            <p>Edge AI / TinyML Anomaly Detection with Node‑RED: Built an edge‑AI system for real‑time anomaly detection using TinyML on devices such as ESP32/Raspberry Pi, with Node‑RED for data visualization, monitoring, and IoT‑based system integration.</p>
            <p>Autonomous Robotics Platform: Developed an autonomous mobile robotic platform integrating ROS/ROS 2, SLAM, navigation, computer vision, and sensors to enable mapping, localization, path planning, and autonomous movement in dynamic environments.</p>
          </div>

          <div className="relative mt-8 max-w-md w-full">
            <input
              type="text"
              placeholder="Search journals or tech stacks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-5 py-3 rounded-full border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 shadow-premium font-sans text-sm text-brand-dark"
            />
            <Search className="w-5 h-5 text-brand-dark/30 absolute right-4 top-3" />
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#FCFCFA]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-9 flex flex-col gap-8">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : blogs.length === 0 ? (
              <div className="text-center py-20 text-brand-dark/50 font-sans">
                No articles match your search parameters.
              </div>
            ) : (
              blogs.map(blog => (
                <PremiumCard key={blog._id} className="flex flex-col md:flex-row gap-6 p-6">
                  <div className="md:w-1/3 rounded-xl overflow-hidden bg-brand-gray/50 flex items-center justify-center shrink-0 border border-brand-primary/5">
                    <img 
                      src={blog.coverImage} 
                      alt={blog.title} 
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-between py-1 flex-1">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-4 text-xs text-brand-dark/55">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(blog.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {blog.author}</span>
                      </div>
                      <h3 className="font-heading font-extrabold text-xl md:text-2xl text-brand-dark hover:text-brand-primary transition-colors leading-tight">
                        <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
                      </h3>
                      <p className="text-brand-dark/70 text-sm leading-relaxed">{blog.excerpt}</p>
                    </div>

                    <div className="flex items-center justify-between mt-6">
                      <div className="flex flex-wrap gap-1.5">
                        {blog.tags.map(t => (
                          <span key={t} className="text-[10px] font-heading font-bold uppercase tracking-wider text-brand-primary/70 bg-brand-primary/5 px-2 py-0.5 rounded-full border border-brand-primary/5">
                            {t}
                          </span>
                        ))}
                      </div>
                      
                      <Link 
                        to={`/blogs/${blog.slug}`}
                        className="flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-gold transition-colors font-heading"
                      >
                        Read Article <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </PremiumCard>
              ))
            )}
          </div>

          <div className="lg:col-span-3 flex flex-col gap-8">
            {/* Category Filter */}
            <div className="glass-panel p-6 rounded-premium border border-brand-primary/10 shadow-premium mb-6">
              <h4 className="font-heading font-semibold text-base text-brand-dark mb-4 flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-primary" /> Filter Categories
              </h4>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveCategory('All')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold font-heading transition-all ${
                    activeCategory === 'All' 
                      ? 'bg-brand-primary text-white' 
                      : 'bg-brand-primary/5 text-brand-dark/70 hover:bg-brand-primary/10'
                  }`}
                >
                  All
                </button>
                {allCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold font-heading transition-all ${
                      activeCategory === cat 
                        ? 'bg-brand-primary text-white' 
                        : 'bg-brand-primary/5 text-brand-dark/70 hover:bg-brand-primary/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            {/* Tag Filter */}
            <div className="glass-panel p-6 rounded-premium border border-brand-primary/10 shadow-premium">
              <h4 className="font-heading font-semibold text-base text-brand-dark mb-4 flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-primary" /> Filter Tags
              </h4>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTag('')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold font-heading transition-all ${
                    activeTag === '' 
                      ? 'bg-brand-primary text-white' 
                      : 'bg-brand-primary/5 text-brand-dark/70 hover:bg-brand-primary/10'
                  }`}
                >
                  All Tags
                </button>
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setActiveTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold font-heading transition-all ${
                      activeTag === tag 
                        ? 'bg-brand-primary text-white' 
                        : 'bg-brand-primary/5 text-brand-dark/70 hover:bg-brand-primary/10'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blogs;
