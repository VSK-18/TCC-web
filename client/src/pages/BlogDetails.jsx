// src/pages/BlogDetails.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, ArrowLeft, Clock } from 'lucide-react';
import { defaultBlogs } from '../data/defaultBlogs';

const BlogDetails = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/blogs/${slug}`);
        if (res.data) {
          setBlog(res.data);
        } else {
          const mock = defaultBlogs.find(b => b.slug === slug || b._id === slug);
          setBlog(mock || null);
        }
      } catch (error) {
        console.error('Error fetching blog details:', error);
        const mock = defaultBlogs.find(b => b.slug === slug || b._id === slug);
        setBlog(mock || null);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FCFCFA]">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg[#FCFCFA] gap-4">
        <h2 className="font-heading font-bold text-2xl text-brand-dark">Article Not Found</h2>
        <Link to="/blogs" className="px-5 py-2.5 bg-brand-primary text-white rounded-full text-sm font-semibold">Back to Journals</Link>
      </div>
    );
  }

  return (
    <div className="relative overflow-x-hidden pt-24 pb-20 bg[#FCFCFA]">
      <div className="max-w-4xl mx-auto px-6">
        <Link to="/blogs" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-brand-gold transition-colors mb-8 font-heading">
          <ArrowLeft className="w-4 h-4" /> Back to Journal List
        </Link>
        {/* Cover */}
        <div className="rounded-premium overflow-hidden border border-brand-primary/10 bg-brand-gray/50 flex items-center justify-center h-64 md:h-[400px] mb-8">
          <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
        </div>
        {/* Article Meta */}
        <div className="flex flex-wrap items-center gap-6 text-sm text-brand-dark/60 mb-4 font-sans">
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-primary" />{' '}
            {new Date(blog.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="flex items-center gap-2">
            <User className="w-4 h-4 text-brand-primary" /> {blog.author}
          </span>
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-primary" /> {blog.readTime || '6 Min Read'}
          </span>
        </div>
        <h1 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark leading-tight mb-6">
          {blog.title}
        </h1>
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {blog.tags.map(t => (
            <span key={t} className="text-xs font-heading font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/5 px-3 py-1 rounded-full border border-brand-primary/5">
              {t}
            </span>
          ))}
        </div>
        {/* Body Content */}
        <article className="prose prose-blue max-w-none text-brand-dark/85 font-sans leading-relaxed text-base space-y-6" dangerouslySetInnerHTML={{ __html: blog.content }} />
      </div>
    </div>
  );
};

export default BlogDetails;
