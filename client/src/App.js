const { useState, useEffect } = React;

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [watched, setWatched] = useState([]);
  const [recs, setRecs] = useState([]);

  useEffect(() => {
    fetch('/api/watched').then(res => res.json()).then(setWatched);
    fetch('/api/recommendations').then(res => res.json()).then(setRecs);
  }, []);

  const search = async () => {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setResults(data);
  };

  const add = async (movie) => {
    await fetch('/api/watched', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tmdbId: movie.id, title: movie.title, posterPath: movie.poster_path })
    });
    const wl = await fetch('/api/watched').then(res => res.json());
    setWatched(wl);
  };

  const refreshRecs = async () => {
    const r = await fetch('/api/recommendations').then(res => res.json());
    setRecs(r);
  };

  return (
    <div>
      <h1>Movie Recommendations</h1>
      <div>
        <input value={query} onChange={e => setQuery(e.target.value)} />
        <button onClick={search}>Search</button>
      </div>
      <div>
        <h2>Results</h2>
        {results.map(m => (
          <div key={m.id}>
            {m.poster_path && <img src={`https://image.tmdb.org/t/p/w200${m.poster_path}`} alt={m.title} />}
            <span>{m.title}</span>
            <button onClick={() => add(m)}>Add to Watched</button>
          </div>
        ))}
      </div>
      <div>
        <h2>Watched</h2>
        {watched.map(m => (
          <div key={m.id || m.tmdb_id}>
            {m.poster_path && <img src={`https://image.tmdb.org/t/p/w200${m.poster_path}`} alt={m.title} />}
            <span>{m.title}</span>
          </div>
        ))}
      </div>
      <div>
        <h2>Recommendations</h2>
        <button onClick={refreshRecs}>Refresh</button>
        {recs.map(m => (
          <div key={m.id || m.tmdb_id}>
            {m.poster_path && <img src={`https://image.tmdb.org/t/p/w200${m.poster_path}`} alt={m.title} />}
            <span>{m.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
