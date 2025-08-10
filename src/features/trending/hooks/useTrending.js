import { useState, useEffect, useCallback } from "react";
import { useGenres } from "@/contexts/GenresContext";

import {
  fetchDetails,
  fetchTrendingsMedia,
} from "@/features/trending/services/trendingServices";

export function useTrending() {
  const [trendings, setTrendings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [page, setPage] = useState(1);
  const [isAutoLoad, setIsAutoLoad] = useState(false);
  const { isTopRatedOn } = useGenres();
  const [totalPages, setTotalPages] = useState(null);

  const fetchTrendings = useCallback(
    async function (signal) {
      const token = import.meta.env.VITE_TMDB_API_TOKEN;

      setIsLoading(true);
      setIsError(false);

      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: signal,
      };

      try {
        let data = await fetchTrendingsMedia(page, options);

        setTotalPages(data.total_pages);

        const filteredData =
          data?.results?.filter(
            (item) => item.media_type !== "person",
          ) || [];

        const detailedFilteredData = await Promise.all(
          filteredData.map((item) =>
            fetchDetails(item, options),
          ),
        );

        let sorted = [];
        if (isTopRatedOn) {
          // sort by top rated
          sorted = [...detailedFilteredData].sort(
            (a, b) => {
              const ratingA =
                a.vote_average || a.score || 0;
              const ratingB =
                b.vote_average || b.score || 0;
              return ratingB - ratingA; // highest rating first
            },
          );
        } else {
          sorted = detailedFilteredData;
        }

        setTrendings((prev) => [
          ...prev,
          ...sorted.filter(Boolean),
        ]);
      } catch (e) {
        if (e.name !== "AbortError") {
          console.log(e.message);
          setIsError(true);
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [isTopRatedOn, page],
  );

  useEffect(() => {
    setTrendings([]);
    setPage(1);
  }, [isTopRatedOn]);

  useEffect(
    function () {
      const controller = new AbortController();
      fetchTrendings(controller.signal);
      return () => {
        controller.abort();
      };
    },
    [fetchTrendings],
  );

  function getNextTrendingsPage() {
    setPage((prev) => prev + 1);
  }

  return {
    trendings,
    isLoading,
    isError,
    getNextTrendingsPage,
    isAutoLoad,
    setIsAutoLoad,
    totalPages,
    page,
  };
}
