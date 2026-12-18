import { useEffect, useState } from 'react';
import axios from 'axios';
import { defaultBlogs } from '../../data/defaultBlogs';
import { categoryMap } from '../../data/journal';

const normalise = (blog) => ({
  ...blog,
  category: categoryMap[blog.category] || blog.category || 'Journal',
  tags: Array.isArray(blog.tags) ? blog.tags : [],
});

// Articles from the API when it has any, otherwise the journal's own articles.
export function useJournal() {
  const [blogs, setBlogs] = useState(null);
  useEffect(() => {
    let alive = true;
    axios
      .get('/api/blogs')
      .then((res) => {
        if (!alive) return;
        const list = Array.isArray(res.data) && res.data.length ? res.data : defaultBlogs;
        setBlogs(list.map(normalise));
      })
      .catch(() => alive && setBlogs(defaultBlogs.map(normalise)));
    return () => {
      alive = false;
    };
  }, []);
  return blogs;
}

// One article by slug, from the API or the journal's own articles.
export function useArticle(slug) {
  const [state, setState] = useState({ slug: null, blog: null });
  useEffect(() => {
    let alive = true;
    const fallback = () => defaultBlogs.find((b) => b.slug === slug || b._id === slug) ?? null;
    axios
      .get(`/api/blogs/${encodeURIComponent(slug)}`)
      .then((res) => alive && setState({ slug, blog: res.data && res.data.title ? res.data : fallback() }))
      .catch(() => alive && setState({ slug, blog: fallback() }));
    return () => {
      alive = false;
    };
  }, [slug]);
  const loading = state.slug !== slug;
  return { loading, blog: !loading && state.blog ? normalise(state.blog) : null };
}

export const formatDate = (value, month = 'short') =>
  value ? new Date(value).toLocaleDateString('en-IN', { year: 'numeric', month, day: 'numeric' }) : '';
