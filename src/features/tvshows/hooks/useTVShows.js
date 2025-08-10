import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useGenres } from "@/contexts/GenresContext";
import {
  fetchTVShowsByGenre,
  fetchTopTVShows,
  fetchTVShowDetails,
} from "@/features/tvShows/services/tvShowServices";

export function useTVShows() {
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [tvShows, setTVShows] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(null);
  const [isAutoLoad, setIsAutoLoad] = useState(false);
  const { isTopRatedOn, genre } = useGenres();

  const topRatedFilter = useMemo(
    () => (isTopRatedOn ? "top_rated" : "popular"),
    [isTopRatedOn],
  );

  const topRatedPlusGenre = useMemo(
    () =>
      isTopRatedOn
        ? "&sort_by=vote_average.desc&vote_count.gte=100"
        : "",
    [isTopRatedOn],
  );

  const fetchTVShows = useCallback(
    async function (signal) {
      const token = import.meta.env.VITE_TMDB_API_TOKEN;

      setIsLoading(true);
      setIsError(false);

      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          authorization: `Bearer ${token}`,
        },
        signal: signal,
      };

      try {
        let data = null;
        if (genre) {
          data = await fetchTVShowsByGenre({
            genreId: genre.id,
            filter: topRatedPlusGenre,
            page,
            options,
          });
        } else {
          data = await fetchTopTVShows({
            filter: topRatedFilter,
            page,
            options,
          });
        }

        setTotalPages(data.total_pages);

        const detailedData = await Promise.all(
          data.results.map(async (item) => {
            try {
              return await fetchTVShowDetails(
                item.id,
                options,
              );
            } catch (e) {
              console.log(e.message);
              return null;
            }
          }),
        );

        setTVShows((prev) => [
          ...prev,
          ...detailedData.filter(Boolean),
        ]);
      } catch (e) {
        if (e.name !== "AbortError") {
          setIsError(true);
          console.log(e.message);
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [genre, page, topRatedFilter, topRatedPlusGenre],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchTVShows(controller.signal);
    return () => controller.abort();
  }, [fetchTVShows]);

  useEffect(() => {
    setTVShows([]);
    setPage(1);
  }, [isTopRatedOn, genre]);

  function loadNextTVShowPage() {
    setPage((p) => p + 1);
  }

  return {
    tvShows,
    isLoading,
    isError,
    loadNextTVShowPage,
    isAutoLoad,
    setIsAutoLoad,
    totalPages,
    page,
  };
}
