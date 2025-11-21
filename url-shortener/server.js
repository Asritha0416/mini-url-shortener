// Minimal URL shortener backend
const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const validUrl = require('valid-url');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/urlshort';
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Models
const linkSchema = new mongoose.Schema({
  shortId: { type: String, index: true, unique: true },
  url: String,
  title: String,
  clicks: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
const Link = mongoose.model('Link', linkSchema);

const clickSchema = new mongoose.Schema({
  linkId: { type: mongoose.Schema.Types.ObjectId, ref: 'Link' },
  timestamp: { type: Date, default: Date.now },
  referrer: String,
  ua: String,
  ip: String
});
const Click = mongoose.model('Click', clickSchema);

function genShortId(n = 6) {
  return crypto.randomBytes(Math.ceil(n * 3 / 4)).toString('base64url').slice(0, n);
}

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// Create short link
app.post('/api/links', async (req, res) => {
  try {
    const { url, title } = req.body;
    if (!url || !validUrl.isWebUri(url)) return res.status(400).json({ error: 'Invalid URL' });

    // Ensure unique shortId
    let shortId = genShortId(6);
    while (await Link.findOne({ shortId })) {
      shortId = genShortId(6);
    }

    const link = new Link({ shortId, url, title });
    await link.save();
    res.json({ shortId, shortUrl: `${req.protocol}://${req.get('host')}/${shortId}`, link });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Redirect & log click
app.get('/:shortId', async (req, res) => {
  try {
    const { shortId } = req.params;
    const link = await Link.findOne({ shortId, active: true });
    if (!link) return res.status(404).send('Not found');

    const clickData = {
      linkId: link._id,
      referrer: req.get('Referrer') || req.get('Referer') || null,
      ua: req.get('User-Agent') || null,
      ip: req.ip
    };
    // Log click (async)
    Click.create(clickData).catch(e => console.error('click log error', e));
    Link.updateOne({ _id: link._id }, { $inc: { clicks: 1 } }).catch(e => console.error(e));

    return res.redirect(302, link.url);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// List links
app.get('/api/links', async (req, res) => {
  const links = await Link.find().sort({ createdAt: -1 }).limit(100);
  res.json(links);
});

// Link stats (simple)
app.get('/api/links/:id/stats', async (req, res) => {
  const { id } = req.params;
  const clicks = await Click.find({ linkId: id }).sort({ timestamp: -1 }).limit(1000);
  const perDay = {};
  clicks.forEach(c => {
    const d = c.timestamp.toISOString().slice(0,10);
    perDay[d] = (perDay[d] || 0) + 1;
  });
  res.json({ total: clicks.length, perDay, sample: clicks.slice(0,200) });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
