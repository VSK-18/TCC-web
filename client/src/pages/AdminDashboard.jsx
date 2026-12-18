import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, FileText, CheckSquare, Image as ImageIcon, Calendar, 
  Trash2, Edit, Check, Eye, Plus, Send, RefreshCw, X 
} from 'lucide-react';
import PremiumCard from '../components/PremiumCard';

const AdminDashboard = () => {
  const { user, token, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('enquiries');

  // Database states
  const [enquiries, setEnquiries] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [blogForm, setBlogForm] = useState({ title: '', excerpt: '', content: '', tags: '', coverImage: '', published: true });
  const [editingBlogId, setEditingBlogId] = useState(null);
  
  const [galleryForm, setGalleryForm] = useState({ caption: '', category: 'Robotics', imageUrl: '' });
  const [eventForm, setEventForm] = useState({ title: '', description: '', location: '', category: 'Workshop', date: '' });

  // File Upload states
  const [blogImageFile, setBlogImageFile] = useState(null);
  const [galleryImageFile, setGalleryImageFile] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [enqRes, regRes, blogRes, galRes, evRes] = await Promise.all([
        axios.get('/api/enquiries', config),
        axios.get('/api/registrations', config),
        axios.get('/api/blogs/admin', config),
        axios.get('/api/gallery'),
        axios.get('/api/events')
      ]);

      setEnquiries(enqRes.data);
      setRegistrations(regRes.data);
      setBlogs(blogRes.data);
      setGallery(galRes.data);
      setEvents(evRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!user || !token) return undefined;
    // Load on the next tick, so the effect itself never sets state synchronously.
    const id = window.setTimeout(fetchData, 0);
    return () => window.clearTimeout(id);
  }, [user, token, fetchData]);

  // ENQUIRY ACTIONS
  const updateEnquiryStatus = async (id, status) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`/api/enquiries/${id}/status`, { status }, config);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // REGISTRATION ACTIONS
  const updateRegistrationStatus = async (id, status) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`/api/registrations/${id}/status`, { status }, config);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // BLOG ACTIONS
  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } };
      const formData = new FormData();
      formData.append('title', blogForm.title);
      formData.append('excerpt', blogForm.excerpt);
      formData.append('content', blogForm.content);
      formData.append('tags', blogForm.tags);
      formData.append('published', blogForm.published);
      
      if (blogImageFile) {
        formData.append('coverImage', blogImageFile);
      } else if (blogForm.coverImage) {
        formData.append('coverImage', blogForm.coverImage);
      }

      if (editingBlogId) {
        await axios.put(`/api/blogs/${editingBlogId}`, formData, config);
      } else {
        await axios.post('/api/blogs', formData, config);
      }

      setBlogForm({ title: '', excerpt: '', content: '', tags: '', coverImage: '', published: true });
      setBlogImageFile(null);
      setEditingBlogId(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm('Delete this journal article?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`/api/blogs/${id}`, config);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const startEditBlog = (blog) => {
    setEditingBlogId(blog._id);
    setBlogForm({
      title: blog.title,
      excerpt: blog.excerpt,
      content: blog.content,
      tags: blog.tags.join(', '),
      coverImage: blog.coverImage,
      published: blog.published
    });
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // GALLERY ACTIONS
  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } };
      const formData = new FormData();
      formData.append('caption', galleryForm.caption);
      formData.append('category', galleryForm.category);
      
      if (galleryImageFile) {
        formData.append('image', galleryImageFile);
      } else if (galleryForm.imageUrl) {
        formData.append('imageUrl', galleryForm.imageUrl);
      }

      await axios.post('/api/gallery', formData, config);
      setGalleryForm({ caption: '', category: 'Robotics', imageUrl: '' });
      setGalleryImageFile(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteGalleryItem = async (id) => {
    if (!window.confirm('Remove this photo from grid?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`/api/gallery/${id}`, config);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // EVENT ACTIONS
  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post('/api/events', eventForm, config);
      setEventForm({ title: '', description: '', location: '', category: 'Workshop', date: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete this event listing?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`/api/events/${id}`, config);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center font-sans">Verifying command keys...</div>;

  return (
    <div className="min-h-screen bg-brand-gray/30 pt-24 pb-12 font-sans">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-brand-primary/10 pb-6 mb-8">
          <div>
            <h1 className="font-heading font-extrabold text-3xl text-brand-dark">Command Deck</h1>
            <p className="text-brand-dark/50 text-xs mt-1">Status metrics and dynamic content controls.</p>
          </div>

          <button 
            onClick={fetchData} 
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-primary/5 hover:bg-brand-primary/10 text-brand-primary rounded-full text-xs font-semibold font-heading transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </button>
        </div>

        {/* Tab Navigation Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {[
            { id: 'enquiries', label: 'Enquiries', count: enquiries.filter(e => e.status === 'pending').length, icon: <CheckSquare className="w-4 h-4" /> },
            { id: 'registrations', label: 'Registrations', count: registrations.filter(r => r.status === 'pending').length, icon: <BarChart className="w-4 h-4" /> },
            { id: 'blogs', label: 'Blogs', count: blogs.length, icon: <FileText className="w-4 h-4" /> },
            { id: 'gallery', label: 'Gallery', count: gallery.length, icon: <ImageIcon className="w-4 h-4" /> },
            { id: 'events', label: 'Events', count: events.length, icon: <Calendar className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-4 rounded-premium border font-heading text-xs font-semibold flex items-center justify-between transition-all ${
                activeTab === tab.id 
                  ? 'bg-brand-primary text-white border-brand-primary shadow-premium' 
                  : 'bg-white text-brand-dark/70 border-brand-primary/5 hover:bg-brand-primary/5'
              }`}
            >
              <div className="flex items-center gap-2">
                {tab.icon}
                <span>{tab.label}</span>
              </div>
              {tab.count > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-white text-brand-primary' : 'bg-brand-primary/10 text-brand-primary'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Dynamic Loading Overlay */}
        {loading && (
          <div className="text-center py-6 text-xs text-brand-dark/50 animate-pulse">Syncing datasets...</div>
        )}

        {/* 1. ENQUIRIES TAB */}
        {activeTab === 'enquiries' && (
          <div className="flex flex-col gap-6">
            <h3 className="font-heading font-bold text-xl text-brand-dark">Contact Enquiries</h3>
            <div className="overflow-x-auto glass-panel rounded-premium border border-brand-primary/5 shadow-premium">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-brand-primary/5 text-brand-dark/70 font-heading text-xs border-b border-brand-primary/10">
                    <th className="p-4">Contact</th>
                    <th className="p-4">School</th>
                    <th className="p-4">Message</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-primary/5">
                  {enquiries.map(enq => (
                    <tr key={enq._id} className="hover:bg-brand-gray/20">
                      <td className="p-4 flex flex-col gap-0.5">
                        <span className="font-semibold">{enq.name}</span>
                        <span className="text-xs text-brand-dark/50">{enq.email}</span>
                        <span className="text-xs text-brand-dark/50">{enq.phone}</span>
                      </td>
                      <td className="p-4 text-brand-dark/80">{enq.school || 'Not specified'}</td>
                      <td className="p-4 text-brand-dark/70 text-xs max-w-sm">{enq.message}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold uppercase ${
                          enq.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                          enq.status === 'contacted' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {enq.status}
                        </span>
                      </td>
                      <td className="p-4 flex gap-1">
                        {enq.status !== 'contacted' && (
                          <button onClick={() => updateEnquiryStatus(enq._id, 'contacted')} className="p-1.5 bg-blue-500/10 text-blue-600 rounded-lg hover:bg-blue-500/20" title="Mark Contacted">
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        {enq.status !== 'resolved' && (
                          <button onClick={() => updateEnquiryStatus(enq._id, 'resolved')} className="p-1.5 bg-green-500/10 text-green-600 rounded-lg hover:bg-green-500/20" title="Resolve">
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. REGISTRATIONS TAB */}
        {activeTab === 'registrations' && (
          <div className="flex flex-col gap-6">
            <h3 className="font-heading font-bold text-xl text-brand-dark">Workshop & Camp Registrations</h3>
            <div className="overflow-x-auto glass-panel rounded-premium border border-brand-primary/5 shadow-premium">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-brand-primary/5 text-brand-dark/70 font-heading text-xs border-b border-brand-primary/10">
                    <th className="p-4">Student Info</th>
                    <th className="p-4">Parent Details</th>
                    <th className="p-4">Program</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-primary/5">
                  {registrations.map(reg => (
                    <tr key={reg._id} className="hover:bg-brand-gray/20">
                      <td className="p-4 flex flex-col gap-0.5">
                        <span className="font-semibold">{reg.studentName}</span>
                        <span className="text-xs text-brand-dark/50">Age: {reg.age} | Grade: {reg.grade}</span>
                        <span className="text-xs text-brand-dark/50">School: {reg.school || 'None'}</span>
                      </td>
                      <td className="p-4 flex flex-col gap-0.5">
                        <span>{reg.parentName}</span>
                        <span className="text-xs text-brand-dark/50">{reg.email}</span>
                        <span className="text-xs text-brand-dark/50">{reg.phone}</span>
                      </td>
                      <td className="p-4 font-semibold text-brand-primary">{reg.program}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold uppercase ${
                          reg.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                          reg.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {reg.status}
                        </span>
                      </td>
                      <td className="p-4 flex gap-1">
                        {reg.status !== 'confirmed' && (
                          <button onClick={() => updateRegistrationStatus(reg._id, 'confirmed')} className="p-1.5 bg-green-500/10 text-green-600 rounded-lg hover:bg-green-500/20" title="Confirm Booking">
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {reg.status !== 'cancelled' && (
                          <button onClick={() => updateRegistrationStatus(reg._id, 'cancelled')} className="p-1.5 bg-red-500/10 text-red-600 rounded-lg hover:bg-red-500/20" title="Cancel Booking">
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. BLOGS TAB (CRUD) */}
        {activeTab === 'blogs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Editor form */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="glass-panel p-6 rounded-premium border border-brand-primary/10 shadow-premium">
                <h3 className="font-heading font-bold text-lg text-brand-dark mb-4">
                  {editingBlogId ? 'Update Article' : 'Draft New Article'}
                </h3>
                
                <form onSubmit={handleBlogSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Title</label>
                    <input
                      type="text"
                      value={blogForm.title}
                      onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                      placeholder="Article Title..."
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none focus:border-brand-primary"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Excerpt</label>
                    <textarea
                      value={blogForm.excerpt}
                      onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                      placeholder="Brief article summary..."
                      rows="2"
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none focus:border-brand-primary"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Rich Body (HTML Supported)</label>
                    <textarea
                      value={blogForm.content}
                      onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                      placeholder="<p>Article body...</p>"
                      rows="8"
                      className="px-3 py-2 text-xs font-mono border border-brand-primary/10 rounded-lg focus:outline-none focus:border-brand-primary"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={blogForm.tags}
                      onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                      placeholder="Robotics, Coding, AI"
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none focus:border-brand-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Cover Image File</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setBlogImageFile(e.target.files[0])}
                      className="text-xs text-brand-dark/70"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Or Cover Image URL</label>
                    <input
                      type="text"
                      value={blogForm.coverImage}
                      onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                      placeholder="https://example.com/cover.jpg"
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      id="published"
                      checked={blogForm.published}
                      onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })}
                    />
                    <label htmlFor="published" className="text-xs font-semibold text-brand-dark/70">Publish Instantly</label>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button type="submit" className="flex-1 py-2.5 bg-brand-primary text-white rounded-lg text-xs font-bold font-heading hover:bg-brand-primary/95 flex items-center justify-center gap-2">
                      <Send className="w-4 h-4" /> {editingBlogId ? 'Update' : 'Post'}
                    </button>
                    {editingBlogId && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setEditingBlogId(null);
                          setBlogForm({ title: '', excerpt: '', content: '', tags: '', coverImage: '', published: true });
                        }}
                        className="px-4 py-2.5 bg-brand-dark text-white rounded-lg text-xs font-semibold font-heading"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* List */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h3 className="font-heading font-bold text-lg text-brand-dark">Journals Database</h3>
              {blogs.map(blog => (
                <div key={blog._id} className="glass-panel p-5 rounded-premium border border-brand-primary/5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-12 rounded bg-brand-gray/50 overflow-hidden shrink-0 border border-brand-primary/5">
                      <img src={blog.coverImage} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-brand-dark leading-tight">{blog.title}</h4>
                      <p className="text-xs text-brand-dark/50 mt-1">Author: {blog.author} | {blog.published ? 'Published' : 'Draft'}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => startEditBlog(blog)} className="p-1.5 bg-brand-primary/10 text-brand-primary rounded-lg hover:bg-brand-primary/20">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteBlog(blog._id)} className="p-1.5 bg-red-500/10 text-red-600 rounded-lg hover:bg-red-500/20">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. GALLERY TAB (CRUD) */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <div className="glass-panel p-6 rounded-premium border border-brand-primary/10 shadow-premium">
                <h3 className="font-heading font-bold text-lg text-brand-dark mb-4">Add Photo</h3>
                <form onSubmit={handleGallerySubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Caption</label>
                    <input
                      type="text"
                      value={galleryForm.caption}
                      onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                      placeholder="Close up of ESP32..."
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Category</label>
                    <select
                      value={galleryForm.category}
                      onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none bg-white text-brand-dark"
                    >
                      <option value="Robotics">Robotics</option>
                      <option value="Camps">Camps</option>
                      <option value="Exhibitions">Exhibitions</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Image File</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setGalleryImageFile(e.target.files[0])}
                      className="text-xs text-brand-dark/70"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Or Image URL</label>
                    <input
                      type="text"
                      value={galleryForm.imageUrl}
                      onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                      placeholder="https://example.com/photo.jpg"
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none"
                    />
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-brand-primary text-white rounded-lg text-xs font-bold font-heading hover:bg-brand-primary/95 flex items-center justify-center gap-2 mt-2">
                    <Plus className="w-4 h-4" /> Add Item
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              <h3 className="font-heading font-bold text-lg text-brand-dark">Active Showcase Items</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {gallery.map(item => (
                  <div key={item._id} className="relative rounded-premium overflow-hidden border border-brand-primary/5 shadow-premium group">
                    <img src={item.imageUrl} alt="" className="w-full h-32 object-cover" />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button onClick={() => deleteGalleryItem(item._id)} className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-3 bg-white text-xs">
                      <span className="font-bold text-brand-primary uppercase text-[9px] tracking-wider font-heading">{item.category}</span>
                      <p className="text-brand-dark/70 truncate mt-0.5">{item.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. EVENTS TAB (CRUD) */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <div className="glass-panel p-6 rounded-premium border border-brand-primary/10 shadow-premium">
                <h3 className="font-heading font-bold text-lg text-brand-dark mb-4">Create Event</h3>
                <form onSubmit={handleEventSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Event Title</label>
                    <input
                      type="text"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      placeholder="Autonomous Drones Meet..."
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Description</label>
                    <textarea
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      placeholder="Detailed workshop summary..."
                      rows="3"
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-dark/70 font-heading">Location</label>
                    <input
                      type="text"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      placeholder="Classroom B or Virtual Zoom"
                      className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-brand-dark/70 font-heading">Category</label>
                      <select
                        value={eventForm.category}
                        onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                        className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none bg-white text-brand-dark"
                      >
                        <option value="Workshop">Workshop</option>
                        <option value="Exhibition">Exhibition</option>
                        <option value="Hackathon">Hackathon</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-brand-dark/70 font-heading">Event Date</label>
                      <input
                        type="date"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        className="px-3 py-2 text-sm border border-brand-primary/10 rounded-lg focus:outline-none text-brand-dark"
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-brand-primary text-white rounded-lg text-xs font-bold font-heading hover:bg-brand-primary/95 flex items-center justify-center gap-2 mt-2">
                    <Plus className="w-4 h-4" /> Create Event
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              <h3 className="font-heading font-bold text-lg text-brand-dark">Active Events Calendar</h3>
              {events.map(ev => (
                <div key={ev._id} className="glass-panel p-5 rounded-premium border border-brand-primary/5 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-sm text-brand-dark">{ev.title}</h4>
                    <p className="text-xs text-brand-dark/50 mt-1">
                      Date: {new Date(ev.date).toLocaleDateString()} | Location: {ev.location} | Category: {ev.category}
                    </p>
                  </div>
                  <button onClick={() => deleteEvent(ev._id)} className="p-1.5 bg-red-500/10 text-red-600 rounded-lg hover:bg-red-500/20">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
