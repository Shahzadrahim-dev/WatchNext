import {
  fetchTopMovies,
  fetchMoviesByGenre,
  fetchMovieDetails,
} from "@/features/movies/services/movieServices";

const initialState = {
  movieList: [],
  isLoading: false,
  isError: false,
  page: 1,
  isAutoLoad: false,
  totalPages: null,
};

export default function moviesReducer(
  state = initialState,
  action,
) {
  switch (action.type) {
    case "movies/setMovieList":
      return {
        ...state,
        movieList: action.payload,
      };
    case "movies/appendMovieList":
      return {
        ...state,
        movieList: [...state.movieList, ...action.payload],
      };
    case "movies/setIsLoading":
      return {
        ...state,
        isLoading: action.payload,
      };
    case "movies/setIsError":
      return {
        ...state,
        isError: action.payload,
      };
    case "movies/setPage":
      return { ...state, page: action.payload };
    case "movies/incrementPage":
      return { ...state, page: state.page + 1 };
    case "movies/setIsAutoLoad":
      return { ...state, isAutoLoad: action.payload };
    case "movies/setTotalPages":
      return { ...state, totalPages: action.payload };
    default:
      return state;
  }
}

// action creators
export const setMovieList = (movieList) => {
  return {
    type: "movies/setMovieList",
    payload: movieList,
  };
};

export const appendMovieList = (movieList) => {
  return {
    type: "movies/appendMovieList",
    payload: movieList,
  };
};

export const setIsLoading = (isLoading) => {
  return {
    type: "movies/setIsLoading",
    payload: isLoading,
  };
};

export const setIsError = (isError) => {
  return {
    type: "movies/setIsError",
    payload: isError,
  };
};

export const setPage = (page) => {
  return { type: "movies/setPage", payload: page };
};

export const incrementPage = () => {
  return { type: "movies/incrementPage" };
};

export const setIsAutoLoad = (isAutoLoad) => {
  return {
    type: "movies/setIsAutoLoad",
    payload: isAutoLoad,
  };
};

export const setTotalPages = (totalPages) => {
  return {
    type: "movies/setTotalPages",
    payload: totalPages,
  };
};

//thunk
export function fetchMoviesData(
  signal,
  genre,
  topRatedFilter,
  topRatedPlusGenre,
  page,
) {
  return async function (dispatch) {
    const token = import.meta.env.VITE_TMDB_API_TOKEN;

    dispatch(setIsLoading(true));
    dispatch(setIsError(false));

    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${token}`,
      },
      signal,
    };

    try {
      let data = null;

      if (genre) {
        data = await fetchMoviesByGenre({
          genreId: genre.id,
          page,
          filter: topRatedPlusGenre,
          options,
        });
      } else {
        data = await fetchTopMovies({
          filter: topRatedFilter,
          options,
          page,
        });
      }

      dispatch(setTotalPages(data.total_pages));

      const detailedMovies = await Promise.all(
        data.results.map(async (movie) => {
          try {
            return await fetchMovieDetails(
              movie.id,
              options,
            );
          } catch (e) {
            console.log(e.message);
            return null;
          }
        }),
      );

      dispatch(
        appendMovieList(detailedMovies.filter(Boolean)),
      );
    } catch (e) {
      if (e.name !== "AbortError") {
        console.log(e.message);
        dispatch(setIsError(true));
      }
    } finally {
      if (!signal.aborted) {
        dispatch(setIsLoading(false));
      }
    }
  };
}
