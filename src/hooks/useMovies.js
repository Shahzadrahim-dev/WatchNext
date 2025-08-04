import {
  useEffect,
  useCallback,
  useReducer,
  useMemo,
} from "react";
import { useGenres } from "../contexts/useGenresContext";

const initialState = {
  movieList: [],
  isLoading: false,
  isError: false,
  page: 1,
  isAutoLoad: false,
  totalPages: null,
};

function moviesReducer(state, action) {
  switch (action.type) {
    case "setMovieList":
      return {
        ...state,
        movieList: action.payload,
      };
    case "appendMovieList":
      return {
        ...state,
        movieList: [...state.movieList, ...action.payload],
      };
    case "setIsLoading":
      console.log(action.payload);
      return {
        ...state,
        isLoading: action.payload,
      };
    case "setIsError":
      return {
        ...state,
        isError: action.payload,
      };
    case "setPage":
      return { ...state, page: action.payload };
    case "incrementPage":
      return { ...state, page: state.page + 1 };
    case "setIsAutoLoad":
      return { ...state, isAutoLoad: action.payload };
    case "setTotalPages":
      return { ...state, totalPages: action.payload };
    default:
      throw new Error("unknown action");
  }
}

export function useMovies() {
  const [
    {
      movieList,
      isLoading,
      isError,
      page,
      isAutoLoad,
      totalPages,
    },
    dispatch,
  ] = useReducer(moviesReducer, initialState);

  const setMovieList = useCallback((movieList) => {
    dispatch({ type: "setMovieList", payload: movieList });
  }, []);

  const appendMovieList = useCallback((movieList) => {
    dispatch({
      type: "appendMovieList",
      payload: movieList,
    });
  }, []);

  const setIsLoading = useCallback((isLoading) => {
    dispatch({
      type: "setIsLoading",
      payload: isLoading,
    });
  }, []);

  const setIsError = useCallback((isError) => {
    dispatch({
      type: "setIsError",
      payload: isError,
    });
  }, []);

  const setPage = useCallback((page) => {
    dispatch({ type: "setPage", payload: page });
  }, []);

  const incrementPage = useCallback(() => {
    dispatch({ type: "incrementPage" });
  }, []);

  const setIsAutoLoad = useCallback((isAutoLoad) => {
    dispatch({
      type: "setIsAutoLoad",
      payload: isAutoLoad,
    });
  }, []);

  const setTotalPages = useCallback((totalPages) => {
    dispatch({
      type: "setTotalPages",
      payload: totalPages,
    });
  }, []);

  const { isTopRatedOn, genre } = useGenres();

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
    async (signal) => {
      const token = import.meta.env.VITE_TMDB_API_TOKEN;

      setIsLoading(true);
      setIsError(false);

      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          authorization: `Bearer ${token}`,
        },
        signal,
      };

      try {
        let res = null;
        if (genre) {
          res = await fetch(
            `https://api.themoviedb.org/3/discover/movie?with_genres=${genre.id}&page=${page}&language=en-US${topRatedPlusGenre}`,
            options,
          );
        } else {
          res = await fetch(
            `https://api.themoviedb.org/3/movie/${topRatedFilter}?language=en-US&page=${page}`,
            options,
          );
        }

        if (!res.ok)
          throw new Error("There was an error fetching");

        const data = await res.json();

        setTotalPages(data.total_pages);

        const detailedMovies = await Promise.all(
          data.results.map(async (movie) => {
            try {
              const res = await fetch(
                `https://api.themoviedb.org/3/movie/${movie.id}?language=en-US`,
                options,
              );
              if (!res.ok)
                throw new Error("unable to fetch");
              return await res.json();
            } catch (e) {
              console.log(e.message);
              return null;
            }
          }),
        );

        appendMovieList(detailedMovies.filter(Boolean));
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
    [
      genre,
      setIsLoading,
      setIsError,
      setTotalPages,
      appendMovieList,
      page,
      topRatedPlusGenre,
      topRatedFilter,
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
    setMovieList([]);
    setPage(1);
  }, [isTopRatedOn, genre, setMovieList, setPage]);

  const loadNextMoviePage = () => incrementPage();

  return {
    movieList,
    isLoading,
    isError,
    loadNextMoviePage,
    isAutoLoad,
    setIsAutoLoad,
    totalPages,
    page,
  };
}
