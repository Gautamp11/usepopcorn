//custom hook
import { useEffect, useState } from "react";
const API_KEY = "6c51afbf";

export function useMovies(query, callback) {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    function () {
      //using browser api to clean  fetching effect to avoid race condition and diplaying only last fetch req
      const controller = new AbortController();

      async function fetchMovies() {
        if (callback) callback(); // Ensure callback is not causing infinite loop
        try {
          setIsLoading(true);
          setError("");
          const res = await fetch(
            `http://www.omdbapi.com/?apikey=${API_KEY}&s=${query}`,
            { signal: controller.signal }
          );

          if (!res.ok) throw new Error("Something went wrong with fetching");

          const data = await res.json();
          if (data.Response === "False") throw new Error("Movie not found");

          setMovies(data.Search);
          setError("");
        } catch (err) {
          if (err.name !== "AbortError") setError(err.message);
        } finally {
          setIsLoading(false);
        }
      }
      if (query.length < 3) {
        setMovies([]);
        setError("");
        return;
      }

      fetchMovies();
      return function () {
        controller.abort();
      };
    },
    [query] // Remove callback from dependency array to avoid infinite loop
  );

  return { movies, isLoading, error };
}
