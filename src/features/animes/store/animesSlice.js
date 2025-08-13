import {
  fetchTopAnime,
  fetchAnimeByGenre,
} from "@/features/animes/services/animeServices";

const initialState = {
  animes: [],
  isError: false,
  isLoading: false,
  page: 1,
  totalPages: null,
  isAutoLoad: false,
};

export default function animesReducer(
  state = initialState,
  action,
) {
  switch (action.type) {
    case "animes/setAnimes":
      return {
        ...state,
        animes: action.payload,
      };
    case "animes/appendAnimes":
      return {
        ...state,
        animes: [...state.animes, ...action.payload],
      };
    case "animes/setIsError":
      return {
        ...state,
        isError: action.payload,
      };

    case "animes/setIsLoading":
      return {
        ...state,
        isLoading: action.payload,
      };

    case "animes/setPage":
      return {
        ...state,
        page: action.payload,
      };

    case "animes/incrementPage":
      return {
        ...state,
        page: state.page + 1,
      };

    case "animes/setTotalPages":
      return {
        ...state,
        totalPages: action.payload,
      };

    case "animes/setIsAutoLoad":
      return {
        ...state,
        isAutoLoad: action.payload,
      };
    default:
      return state;
  }
}

// action creators
export const setAnimes = (anime) => {
  return { type: "animes/setAnimes", payload: anime };
};

export const appendAnimes = (anime) => {
  return { type: "animes/appendAnimes", payload: anime };
};

export const setIsError = (isError) => {
  return { type: "animes/setIsError", payload: isError };
};

export const setIsLoading = (isLoading) => {
  return {
    type: "animes/setIsLoading",
    payload: isLoading,
  };
};

export const setPage = (page) => {
  return { type: "animes/setPage", payload: page };
};

export const incrementPage = () => {
  return { type: "animes/incrementPage" };
};

export const setTotalPages = (totalPages) => {
  return {
    type: "animes/setTotalPages",
    payload: totalPages,
  };
};

export const setIsAutoLoad = (isAutoLoad) => {
  return {
    type: "animes/setIsAutoLoad",
    payload: isAutoLoad,
  };
};

//thunk
export function fetchAnimeData(
  jaikanGenre,
  page,
  topRatedFilter,
  topRatedPlusGenre,
  signal,
) {
  return async function (dispatch) {
    dispatch(setIsLoading(true));
    dispatch(setIsError(false));

    try {
      let dataObj = null;

      if (jaikanGenre) {
        dataObj = await fetchAnimeByGenre({
          genreId: jaikanGenre.mal_id,
          page,
          signal,
          filter: topRatedPlusGenre,
        });
      } else {
        dataObj = await fetchTopAnime({
          page,
          signal,
          filter: topRatedFilter,
        });
      }

      dispatch(
        setTotalPages(
          dataObj?.pagination.last_visible_page,
        ),
      );

      dispatch(appendAnimes(dataObj?.data));
    } catch (e) {
      if (e.name !== "AbortError") {
        dispatch(setIsError(true));
      }
    } finally {
      if (!signal.aborted) {
        dispatch(setIsLoading(false));
      }
    }
  };
}
