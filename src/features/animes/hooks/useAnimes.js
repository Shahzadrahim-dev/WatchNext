import { useEffect, useCallback, useMemo } from "react";
import { useGenres } from "@/contexts/GenresContext";
import {
  setAnimes,
  setPage,
  incrementPage,
  fetchAnimeData,
  setIsAutoLoad,
  selectAllAnimes,
  selectAnimesState,
} from "@/features/animes/store/animesSlice";
import { useSelector, useDispatch } from "react-redux";

export function useAnimes() {
  const { isTopRatedOn, jaikanGenre } = useGenres();
  const dispatch = useDispatch();

  const {
    isError,
    isLoading,
    page,
    totalPages,
    isAutoLoad,
  } = useSelector(selectAnimesState);
  const animes = useSelector(selectAllAnimes);

  // by default this api returns top rated
  // by applying "filter=bypopularity&" we get popular anime's list, which is what we want as default

  const topRatedFilter = useMemo(
    () => (isTopRatedOn ? "" : "filter=bypopularity&"),
    [isTopRatedOn],
  );

  const topRatedPlusGenre = useMemo(
    () => (isTopRatedOn ? "order_by=score&sort=desc" : ""),
    [isTopRatedOn],
  );

  const fetchAnime = useCallback(
    (signal) => {
      dispatch(
        fetchAnimeData({
          jaikanGenre,
          page,
          topRatedFilter,
          topRatedPlusGenre,
          signal,
        }),
      );
    },
    [
      dispatch,
      jaikanGenre,
      page,
      topRatedFilter,
      topRatedPlusGenre,
    ],
  );

  useEffect(() => {
    dispatch(setAnimes([]));
    dispatch(setPage(1));
  }, [dispatch, isTopRatedOn, jaikanGenre]);

  useEffect(() => {
    const controller = new AbortController();
    fetchAnime(controller.signal);
    return () => controller.abort();
  }, [fetchAnime]);

  const loadNextAnimePage = () => dispatch(incrementPage());
  const initiateAutoLoad = () => {
    dispatch(setIsAutoLoad(true));
  };

  return {
    animes,
    isError,
    isLoading,
    loadNextAnimePage,
    isAutoLoad,
    initiateAutoLoad,
    page,
    totalPages,
  };
}
