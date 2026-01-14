import { useMemo, useState } from "react";
import "./App.css";

import { getMovieDetails, searchMovies } from "./services/omdb";
import type { OmdbMovieDetails, OmdbSearchItem } from "./services/omdb";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<OmdbSearchItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [details, setDetails] = useState<OmdbMovieDetails | null>(null);

  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = useMemo(
    () => results.find((r) => r.imdbID === selectedId) ?? null,
    [results, selectedId]
  );

  async function handleSearch() {
    const q = query.trim();
    if (!q) return;

    setError(null);
    setLoadingSearch(true);
    setDetails(null);
    setSelectedId(null);

    try {
      const data = await searchMovies(q);
      setResults(data);

      if (data.length === 0) {
        setError("No results found. Try another title.");
      }
    } catch (e: any) {
      setError(e?.message ?? "Search failed.");
      setResults([]);
    } finally {
      setLoadingSearch(false);
    }
  }

  async function handleSelect(imdbID: string) {
    setSelectedId(imdbID);
    setError(null);
    setLoadingDetails(true);

    try {
      const d = await getMovieDetails(imdbID);
      setDetails(d);
    } catch (e: any) {
      setError(e?.message ?? "Could not load details.");
      setDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Movies Database Viewer</h1>
      <p>Search, explore, and view movie details using the OMDb API.</p>

      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search movie..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
        />
        <button onClick={handleSearch} disabled={loadingSearch}>
          {loadingSearch ? "Searching..." : "Search"}
        </button>
      </div>

      {error && (
        <div
          style={{
            marginTop: "1rem",
            padding: "0.75rem 1rem",
            border: "1px solid #444",
            borderRadius: "8px",
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          marginTop: "1.5rem",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "2rem",
          alignItems: "start",
        }}
      >
        <section>
          <h2>Results</h2>

          {results.length === 0 && !loadingSearch && (
            <p>No results yet.</p>
          )}

          <ul style={{ listStyle: "disc", paddingLeft: "1.25rem" }}>
            {results.map((m) => (
              <li key={m.imdbID} style={{ marginBottom: "0.25rem" }}>
                <button
                  onClick={() => handleSelect(m.imdbID)}
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    textDecoration: "underline",
                    fontWeight: m.imdbID === selectedId ? 700 : 400,
                  }}
                  aria-label={`Open details for ${m.Title}`}
                >
                  {m.Title} ({m.Year})
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Details</h2>

          {loadingDetails && <p>Loading details...</p>}

          {!loadingDetails && !details && (
            <p>Select a movie to see details.</p>
          )}

          {!loadingDetails && details && (
            <div style={{ display: "flex", gap: "1rem" }}>
              {details.Poster && details.Poster !== "N/A" ? (
                <img
                  src={details.Poster}
                  alt={`${details.Title} poster`}
                  style={{ width: 180, borderRadius: 10 }}
                />
              ) : (
                <div
                  style={{
                    width: 180,
                    height: 260,
                    border: "1px solid #444",
                    borderRadius: 10,
                  }}
                />
              )}

              <div>
                <h3 style={{ marginTop: 0 }}>
                  {details.Title} ({details.Year})
                </h3>
                <p>
                  <strong>Genre:</strong> {details.Genre ?? "N/A"}
                </p>
                <p>
                  <strong>Runtime:</strong> {details.Runtime ?? "N/A"}
                </p>
                <p>
                  <strong>Director:</strong> {details.Director ?? "N/A"}
                </p>
                <p>
                  <strong>IMDb:</strong> {details.imdbRating ?? "N/A"}
                </p>
                <p style={{ maxWidth: 520 }}>
                  {details.Plot ?? "N/A"}
                </p>

                {selected?.Type && (
                  <p>
                    <strong>Type:</strong> {selected.Type}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
