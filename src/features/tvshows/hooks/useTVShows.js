import { useEffect, useCallback, useMemo } from "react";
import { useGenres } from "@/contexts/GenresContext";
import { useDispatch, useSelector } from "react-redux";
import {
  selectTVShowState,
  selectAllTVShows,
  fetchTVShowsData,
  setIsAutoLoad,
  setPage,
  incrementPage,
  setTVShows,
} from "@/features/tvShows/store/tvShowsSlice";

export function useTVShows() {
  const {
    isLoading,
    isError,
    page,
    isAutoLoad,
    totalPages,
  } = useSelector(selectTVShowState);

  const tvShows = useSelector(selectAllTVShows);
  const dispatch = useDispatch();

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
    function (signal) {
      dispatch(
        fetchTVShowsData({
          signal,
          genre,
          topRatedFilter,
          topRatedPlusGenre,
          page,
        }),
      );
    },
    [
      dispatch,
      genre,
      page,
      topRatedFilter,
      topRatedPlusGenre,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchTVShows(controller.signal);
    return () => controller.abort();
  }, [fetchTVShows]);

  useEffect(() => {
    dispatch(setTVShows([]));
    dispatch(setPage(1));
  }, [isTopRatedOn, genre, dispatch]);

  function loadNextTVShowPage() {
    dispatch(incrementPage());
  }
  const initiateAutoLoad = () =>
    dispatch(setIsAutoLoad(true));

  return {
    tvShows,
    isLoading,
    isError,
    loadNextTVShowPage,
    isAutoLoad,
    initiateAutoLoad,
    totalPages,
    page,
  };
}
