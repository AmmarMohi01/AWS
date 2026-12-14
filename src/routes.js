const express = require('express');
const pool = require('./db');
const { generateRandomWords } = require('./utils');
const router = express.Router();

function validUrl(value) {
  if (typeof value !== 'string' || value.length > 2048 || value !== value.trim() || /[\u0000-\u001f\u007f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}
router.get('/', (req, res) => res.sendStatus(200));
router.get('/ready', async (req, res) => {
  try { await pool.query('SELECT 1'); res.sendStatus(200); }
  catch { res.sendStatus(503); }
});
router.post('/shorten', async (req, res) => {
  const originalUrl = req.body && req.body.originalUrl;
  if (!originalUrl) return res.status(400).json({error: 'URL is required'});
  if (!validUrl(originalUrl)) return res.status(400).json({error: 'Valid HTTP or HTTPS URL required'});
  try {
    for (let attempt = 0; attempt < 10; attempt++) {
      const path = generateRandomWords();
      const result = await pool.query(
        'INSERT INTO urls (short_path, original_url) VALUES ($1, $2) ON CONFLICT (short_path) DO NOTHING RETURNING short_path',
        [path, originalUrl]
      );
      if (result.rowCount === 1) return res.json({shortUrl: '/go/' + path});
    }
    return res.status(503).json({error: 'Try again later'});
  } catch { return res.status(503).json({error: 'Storage unavailable'}); }
});
router.get('/go/:path', async (req, res) => {
  try {
    const result = await pool.query('SELECT original_url FROM urls WHERE short_path = $1', [req.params.path]);
    if (!result.rowCount) return res.status(404).json({error: 'URL not found'});
    const url = result.rows[0].original_url;
    if (!validUrl(url)) return res.status(404).json({error: 'URL not found'});
    return res.redirect(url);
  } catch { return res.status(503).json({error: 'Storage unavailable'}); }
});
module.exports = router;
