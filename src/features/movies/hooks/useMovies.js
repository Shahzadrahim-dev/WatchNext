import { useEffect, useCallback, useMemo } from "react";
import { useGenres } from "@/contexts/GenresContext";
import { useDispatch, useSelector } from "react-redux";
import {
  incrementPage,
  setPage,
  setMovieList,
  fetchMoviesData,
  setIsAutoLoad,
  selectMoviesState,
  selectAllMovies,
} from "@/features/movies/store/moviesSlice";

export function useMovies() {
  const { isTopRatedOn, genre } = useGenres();
  const dispatch = useDispatch();
  const {
    isLoading,
    isError,
    page,
    isAutoLoad,
    totalPages,
  } = useSelector(selectMoviesState);
  const movieList = useSelector(selectAllMovies);

  const topRatedFilter = useMemo(
    () => (isTopRatedOn ? "top_rated" : "popular"),
    [isTopRatedOn],
  );

  const topRatedPlusGenre = useMemo(
    () =>
      isTopRatedOn
        ? "&sort_by=vote_average.desc&vote_count.gte=1000"
        : "",
    [isTopRatedOn],
  );

  const fetchMovies = useCallback(
    (signal) => {
      dispatch(
        fetchMoviesData({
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
      topRatedFilter,
      topRatedPlusGenre,
      page,
    ],
  );

  useEffect(
    function () {
      const controller = new AbortController();
      fetchMovies(controller.signal);
      return () => {
        controller.abort();
      };
    },
    [fetchMovies],
  );

  useEffect(() => {
    dispatch(setMovieList([]));
    dispatch(setPage(1));
  }, [isTopRatedOn, genre, dispatch]);

  const loadNextMoviePage = () => dispatch(incrementPage());
  const initiateAutoLoad = () =>
    dispatch(setIsAutoLoad(true));

  return {
    movieList,
    isLoading,
    isError,
    loadNextMoviePage,
    isAutoLoad,
    initiateAutoLoad,
    totalPages,
    page,
  };
}
