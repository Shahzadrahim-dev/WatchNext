import {
  useEffect,
  useCallback,
  useReducer,
  useMemo,
} from "react";
import { useGenres } from "../contexts/useGenresContext";

const initialState = {
  animes: [],
  isError: false,
  isLoading: false,
  page: 1,
  totalPages: null,
  isAutoLoad: false,
};

function animesReducer(state, action) {
  switch (action.type) {
    case "setAnimes":
      return {
        ...state,
        animes: action.payload,
      };
    case "appendAnimes":
      return {
        ...state,
        animes: [...state.animes, ...action.payload],
      };
    case "setIsError":
      return {
        ...state,
        isError: action.payload,
      };

    case "setIsLoading":
      return {
        ...state,
        isLoading: action.payload,
      };

    case "setPage":
      return {
        ...state,
        page: action.payload,
      };

    case "incrementPage":
      return {
        ...state,
        page: state.page + 1,
      };

    case "setTotalPages":
      return {
        ...state,
        totalPages: action.payload,
      };

    case "setIsAutoLoad":
      return {
        ...state,
        isAutoLoad: action.payload,
      };
    default:
      throw new Error("Unknown action");
  }
}

export function useAnimes() {
  const [
    {
      animes,
      isError,
      isLoading,
      page,
      totalPages,
      isAutoLoad,
    },
    dispatch,
  ] = useReducer(animesReducer, initialState);

  const setAnimes = useCallback((anime) => {
    dispatch({ type: "setAnimes", payload: anime });
  }, []);

  const appendAnimes = useCallback((anime) => {
    dispatch({ type: "appendAnimes", payload: anime });
  }, []);

  const setIsError = useCallback((isError) => {
    dispatch({ type: "setIsError", payload: isError });
  }, []);

  const setIsLoading = useCallback((isLoading) => {
    dispatch({ type: "setIsLoading", payload: isLoading });
  }, []);

  const setPage = useCallback((page) => {
    dispatch({ type: "setPage", payload: page });
  }, []);

  const incrementPage = useCallback(() => {
    dispatch({ type: "incrementPage" });
  }, []);

  const setTotalPages = useCallback((totalPages) => {
    dispatch({
      type: "setTotalPages",
      payload: totalPages,
    });
  }, []);

  const setIsAutoLoad = useCallback((isAutoLoad) => {
    dispatch({
      type: "setIsAutoLoad",
      payload: isAutoLoad,
    });
  }, []);

  const { isTopRatedOn, jaikanGenre } = useGenres();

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
    async function (signal) {
      setIsLoading(true);
      setIsError(false);

      try {
        let res = null;
        if (jaikanGenre) {
          res = await fetch(
            ` https://api.jikan.moe/v4/anime?genres=${jaikanGenre.mal_id}&${topRatedPlusGenre}&page=${page}`,
            { signal: signal },
          );
        } else {
          res = await fetch(
            `https://api.jikan.moe/v4/top/anime?${topRatedFilter}page=${page}`,
            { signal: signal },
          );
        }

        if (!res.ok) throw new Error("unable to fetch");
        const dataObj = await res.json();

        setTotalPages(
          dataObj?.pagination.last_visible_page,
        );

        appendAnimes(dataObj?.data);
      } catch (e) {
        if (e.name !== "AbortError") {
          setIsError(true);
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },

    [
      appendAnimes,
      jaikanGenre,
      page,
      setIsError,
      setIsLoading,
      setTotalPages,
      topRatedFilter,
      topRatedPlusGenre,
    ],
  );

  useEffect(() => {
    setAnimes([]);
    setPage(1);
  }, [isTopRatedOn, jaikanGenre, setAnimes, setPage]);

  useEffect(() => {
    const controller = new AbortController();
    fetchAnime(controller.signal);
    return () => controller.abort();
  }, [fetchAnime]);

  const loadNextAnimePage = () => incrementPage();

  return {
    animes,
    isError,
    isLoading,
    loadNextAnimePage,
    isAutoLoad,
    setIsAutoLoad,
    page,
    totalPages,
  };
}
