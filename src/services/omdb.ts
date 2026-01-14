const API_KEY = import.meta.env.VITE_OMDB_API_KEY as string;

export type OmdbSearchItem = {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  Type: string;
};

export type OmdbMovieDetails = {
  imdbID: string;
  Title: string;
  Year: string;
  Rated?: string;
  Runtime?: string;
  Genre?: string;
  Director?: string;
  Plot?: string;
  Poster?: string;
  imdbRating?: string;
};

type OmdbSearchResponse =
  | { Response: "True"; Search: OmdbSearchItem[] }
  | { Response: "False"; Error: string };

type OmdbDetailsResponse =
  | ({ Response: "True" } & OmdbMovieDetails)
  | { Response: "False"; Error: string };

function requireKey() {
  if (!API_KEY) throw new Error("Missing VITE_OMDB_API_KEY in .env");
}

export async function searchMovies(query: string): Promise<OmdbSearchItem[]> {
  const q = query.trim();
  if (!q) return [];

  requireKey();

  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(q)}`;
  const res = await fetch(url);
  const data: OmdbSearchResponse = await res.json();

  if (data.Response === "False") return [];
  return data.Search;
}

export async function getMovieDetails(imdbID: string): Promise<OmdbMovieDetails> {
  requireKey();

  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=short`;
  const res = await fetch(url);
  const data: OmdbDetailsResponse = await res.json();

  if (data.Response === "False") throw new Error(data.Error || "OMDb error");
  return data as OmdbMovieDetails;
}
