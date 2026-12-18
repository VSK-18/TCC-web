const express = require('express');
const router = express.Router();
const Blog = require('../models/Blog');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', async (req, res) => {
  try {
    const { tag, search } = req.query;
    let query = { published: true };
    if (tag) {
      query.tags = tag;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    const blogs = await Blog.find(query).sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blogs', error: error.message });
  }
});

router.get('/admin', protect, async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin blogs', error: error.message });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blog details', error: error.message });
  }
});

router.post('/', protect, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, content, excerpt, tags, published } = req.body;
    let coverImageUrl = '';
    
    if (req.file) {
      coverImageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.coverImage) {
      coverImageUrl = req.body.coverImage;
    } else {
      return res.status(400).json({ message: 'Cover image is required' });
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const existing = await Blog.findOne({ slug });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const blog = new Blog({
      title,
      slug: finalSlug,
      content,
      excerpt,
      coverImage: coverImageUrl,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
      published: published === 'true' || published === true
    });

    await blog.save();
    res.status(201).json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Error creating blog', error: error.message });
  }
});

router.put('/:id', protect, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, content, excerpt, tags, published } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (title && title !== blog.title) {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      const existing = await Blog.findOne({ slug });
      blog.slug = existing ? `${slug}-${Date.now()}` : slug;
      blog.title = title;
    }

    if (content) blog.content = content;
    if (excerpt) blog.excerpt = excerpt;
    if (tags) {
      blog.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    }
    if (published !== undefined) {
      blog.published = published === 'true' || published === true;
    }

    if (req.file) {
      blog.coverImage = `/uploads/${req.file.filename}`;
    } else if (req.body.coverImage) {
      blog.coverImage = req.body.coverImage;
    }

    await blog.save();
    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Error updating blog', error: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting blog', error: error.message });
  }
});

module.exports = router;
