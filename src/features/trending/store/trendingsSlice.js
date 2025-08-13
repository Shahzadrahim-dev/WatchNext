import {
  fetchDetails,
  fetchTrendingsMedia,
} from "@/features/trending/services/trendingServices";

const initialState = {
  trendings: [],
  isLoading: false,
  isError: false,
  page: 1,
  isAutoLoad: false,
  totalPages: null,
};

export default function trendingsReducer(
  state = initialState,
  action,
) {
  switch (action.type) {
    case "trendings/setTrendings":
      return { ...state, trendings: action.payload };
    case "trendings/appendTrendings":
      return {
        ...state,
        trendings: [...state.trendings, ...action.payload],
      };
    case "trendings/setIsLoading":
      return { ...state, isLoading: action.payload };
    case "trendings/setIsError":
      return { ...state, isError: action.payload };
    case "trendings/setPage":
      return { ...state, page: action.payload };
    case "trendings/incrementPage":
      return { ...state, page: state.page + 1 };
    case "trendings/setIsAutoLoad":
      return { ...state, isAutoLoad: action.payload };
    case "trendings/setTotalPages":
      return { ...state, totalPages: action.payload };
    default:
      return state;
  }
}

//action creators
export const appendTrendings = (trending) => {
  return {
    type: "trendings/appendTrendings",
    payload: trending,
  };
};
export const setTrendings = (trending) => {
  return {
    type: "trendings/setTrendings",
    payload: trending,
  };
};
export const setIsLoading = (isLoading) => {
  return {
    type: "trendings/setIsLoading",
    payload: isLoading,
  };
};
export const setIsError = (isError) => {
  return { type: "trendings/setIsError", payload: isError };
};
export const setPage = (page) => {
  return { type: "trendings/setPage", payload: page };
};
export const incrementPage = () => {
  return { type: "trendings/incrementPage" };
};
export const setIsAutoLoad = (isAutoLoad) => {
  return {
    type: "trendings/setIsAutoLoad",
    payload: isAutoLoad,
  };
};
export const setTotalPages = (totalPages) => {
  return {
    type: "trendings/setTotalPages",
    payload: totalPages,
  };
};

//thunk
export function fetchTrendingsData(
  signal,
  page,
  isTopRatedOn,
) {
  return async function (dispatch) {
    const token = import.meta.env.VITE_TMDB_API_TOKEN;

    dispatch(setIsLoading(true));
    dispatch(setIsError(false));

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

      dispatch(setTotalPages(data.total_pages));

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
        sorted = [...detailedFilteredData].sort((a, b) => {
          const ratingA = a.vote_average || a.score || 0;
          const ratingB = b.vote_average || b.score || 0;
          return ratingB - ratingA; // highest rating first
        });
      } else {
        sorted = detailedFilteredData;
      }

      dispatch(appendTrendings(sorted.filter(Boolean)));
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
