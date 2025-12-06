require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const dns = require('dns');
const urlParser = require('url');

let urlDatabase = [];
let id = 1;

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});


app.post('/api/shorturl', express.urlencoded({ extended: false }), (req, res) => {
  const originalUrl = req.body.url;

  // ✅ Validate URL format
  const parsedUrl = urlParser.parse(originalUrl);

  if (!parsedUrl.hostname) {
    return res.json({ error: 'invalid url' });
  }

  // ✅ Verify DNS exists
  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    // ✅ Save URL with short ID
    const shortUrl = id++;
    urlDatabase.push({
      original_url: originalUrl,
      short_url: shortUrl
    });

    // ✅ Correct FCC response format
    res.json({
      original_url: originalUrl,
      short_url: shortUrl
    });
  });
});

app.get('/api/shorturl/:short_url', (req, res) => {
  const shortUrl = parseInt(req.params.short_url);

  const urlEntry = urlDatabase.find(entry => entry.short_url === shortUrl);

  if (urlEntry) {
    return res.redirect(urlEntry.original_url);
  } else {
    return res.json({ error: 'No short URL found for the given input' });
  }
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
