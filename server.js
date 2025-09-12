// Simple Express server for blogging site (JSON file storage)
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '1234';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const BLOGS_FILE = path.join(__dirname, 'blogs.json');

function readBlogs() {
  try {
    const raw = fs.readFileSync(BLOGS_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

function writeBlogs(arr) {
  fs.writeFileSync(BLOGS_FILE, JSON.stringify(arr, null, 2));
}

// Simple in-memory token store (for demo only)
const tokens = {};

app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });
  if (password === ADMIN_PASSWORD) {
    const token = uuidv4();
    // valid for 24 hours
    tokens[token] = Date.now() + 24*60*60*1000;
    return res.json({ token });
  }
  return res.status(401).json({ error: 'Invalid credentials' });
});

function requireAuth(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ error: 'No authorization header' });
  const parts = auth.split(' ');
  const token = parts.length === 2 ? parts[1] : auth;
  if (!token || !tokens[token]) return res.status(401).json({ error: 'Invalid token' });
  if (tokens[token] < Date.now()) {
    delete tokens[token];
    return res.status(401).json({ error: 'Token expired' });
  }
  next();
}

app.get('/api/blogs', (req, res) => {
  const blogs = readBlogs();
  res.json(blogs);
});

app.post('/api/blogs', requireAuth, (req, res) => {
  const { title, content, author } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'title and content required' });
  const blogs = readBlogs();
  const blog = { id: uuidv4(), title, content, author: author || 'Anonymous', createdAt: new Date().toISOString() };
  blogs.unshift(blog);
  writeBlogs(blogs);
  res.json(blog);
});

app.put('/api/blogs/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { title, content, author } = req.body;
  const blogs = readBlogs();
  const idx = blogs.findIndex(b => b.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  blogs[idx] = { ...blogs[idx], title: title || blogs[idx].title, content: content || blogs[idx].content, author: author || blogs[idx].author, updatedAt: new Date().toISOString() };
  writeBlogs(blogs);
  res.json(blogs[idx]);
});

app.delete('/api/blogs/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  let blogs = readBlogs();
  const before = blogs.length;
  blogs = blogs.filter(b => b.id !== id);
  if (blogs.length === before) return res.status(404).json({ error: 'Not found' });
  writeBlogs(blogs);
  res.json({ success: true });
});

// fallback to index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ensure blogs.json exists
if (!fs.existsSync(BLOGS_FILE)) {
  writeBlogs([
    {
      id: uuidv4(),
      title: "Welcome to your new blog!",
      content: "This is a starter post. Edit or delete it when logged in as admin.",
      author: "System",
      createdAt: new Date().toISOString()
    }
  ]);
}

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
