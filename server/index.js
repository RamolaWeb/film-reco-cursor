require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const db = require('./db');
const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const openaiModel = process.env.OPENAI_MODEL || 'gpt-5';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) return res.json([]);
    const response = await axios.get('https://api.themoviedb.org/3/search/movie', {
      params: {
        api_key: process.env.TMDB_API_KEY,
        query
      }
    });
    res.json(response.data.results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/watched', async (req, res) => {
  const { tmdbId, title, posterPath } = req.body;
  try {
    await db.query(
      'INSERT IGNORE INTO watched (tmdb_id, title, poster_path) VALUES (?, ?, ?)',
      [tmdbId, title, posterPath]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/watched', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM watched');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/recommendations', async (req, res) => {
  try {
    const [watchedRows] = await db.query('SELECT title FROM watched');
    if (watchedRows.length === 0) return res.json([]);
    const watchedTitles = watchedRows.map(r => r.title).join(', ');
    const prompt =
      `The user has watched the following movies: ${watchedTitles}. Recommend 5 other movies they might like. Respond with a JSON array of movie titles.`;
    const completion = await openai.chat.completions.create({
      model: openaiModel,
      messages: [{ role: 'user', content: prompt }]
    });
    let recTitles;
    try {
      recTitles = JSON.parse(completion.choices[0].message.content);
    } catch {
      return res.status(500).json({ error: 'Invalid response from OpenAI' });
    }
    await db.query('DELETE FROM recommendations');
    const recommendations = [];
    for (const title of recTitles) {
      const searchRes = await axios.get('https://api.themoviedb.org/3/search/movie', {
        params: { api_key: process.env.TMDB_API_KEY, query: title }
      });
      const movie = searchRes.data.results[0];
      if (movie) {
        await db.query(
          'INSERT IGNORE INTO recommendations (tmdb_id, title, poster_path) VALUES (?, ?, ?)',
          [movie.id, movie.title, movie.poster_path]
        );
        recommendations.push({
          tmdb_id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path
        });
      }
    }
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, async () => {
  await db.init();
  console.log(`Server running on port ${port}`);
});
