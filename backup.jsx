import {
  fetchDetails,
  fetchSearchData,
} from "@/features/search/services/searchServices";

import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

const initialState = {
  isLoading: false,
  searchMedia: [],
  isError: false,
  page: 1,
  totalPages: null,
  isAutoLoad: false,
};

const fetchSearchMediaData = createAsyncThunk(
  "searchMedia/fetchSearchMediaData",
  async (
    {
      signal,
      pageNumber = 1,
      append = false,
      searchInput,
      setHasFetchStarted,
      isTopRatedOn,
      setHasSearched,
    },
    { rejectWithValue, dispatch },
  ) => {
    const token = import.meta.env.VITE_TMDB_API_TOKEN;

    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: signal,
    };

    try {
      if (searchInput.trim().length >= 3) {
        setHasFetchStarted(true);

        if (!append) {
          dispatch(setPage(pageNumber));
          dispatch(setIsAutoLoad(false));
        }

        const [movieData, tvData] = await Promise.all([
          fetchSearchData(
            searchInput,
            pageNumber,
            "movie",
            options,
          ),
          fetchSearchData(
            searchInput,
            pageNumber,
            "tv",
            options,
          ),
        ]);

        const combinedResults = [
          ...(movieData.results?.map((item) => ({
            ...item,
            media_type: "movie",
          })) || []),
          ...(tvData.results?.map((item) => ({
            ...item,
            media_type: "tv",
          })) || []),
        ];

        let sorted = [];

        if (isTopRatedOn) {
          // sort by top rated
          sorted = [...combinedResults].sort((a, b) => {
            const ratingA = a.vote_average || a.score || 0;
            const ratingB = b.vote_average || b.score || 0;
            return ratingB - ratingA; // highest rating first
          });
        } else {
          sorted = combinedResults;
        }

        dispatch(
          setTotalPages(
            Math.max(
              movieData.total_pages,
              tvData.total_pages,
            ),
          ),
        );

        const detailedResults = await Promise.all(
          sorted.map((item) =>
            fetchDetails(item, options, item.media_type),
          ),
        );

        const finalResults =
          detailedResults.filter(Boolean);

        if (append) {
          dispatch(appendSearchMedia(finalResults));
        } else {
          dispatch(setSearchMedia(finalResults));
        }

        setHasSearched(true);
        return {
          searchMedia: finalResults,
          append,
          totalPages: Math.max(
            movieData.total_pages,
            tvData.total_pages,
          ),
        };
      } else {
        dispatch(setPage(1));
        dispatch(setIsAutoLoad(false));
      }
    } catch (e) {
      if (e.name !== "AbortError") {
        console.log(e.message);
        dispatch(setIsError(true));
      }
    }
  },
);

const searchMediaSlice = createSlice({
  name: "searchMedia",
  initialState,
  reducers: {
    setSearchMedia(state, action) {
      state.searchMedia = action.payload;
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    incrementPage(state) {
      state.page += 1;
    },
    setIsAutoLoad(state, action) {
      state.isAutoLoad = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchMediaData.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(
        fetchSearchMediaData.fulfilled,
        (state, action) => {
          if (action.payload.append) {
            state.searchMedia = [
              ...state.searchMedia,
              ...action.payload.searchMedia,
            ];
          } else {
            state.searchMedia = action.payload.searchMedia;
          }

          state.totalPages = action.payload.totalPages;
          state.isLoading = false;
        },
      );
  },
});

export const {
  setPage,
  setIsAutoLoad,
  incrementPage,
  setSearchMedia,
} = searchMediaSlice.actions;
// export default function searchMediaReducer(
//   state = initialState,
//   action,
// ) {
//   switch (action.type) {
//     case "search/setIsLoading":
//       return {
//         ...state,
//         isLoading: action.payload,
//       };

//     case "search/setSearchMedia":
//       return {
//         ...state,
//         searchMedia: action.payload,
//       };

//     case "search/appendSearchMedia":
//       return {
//         ...state,
//         searchMedia: [
//           ...state.searchMedia,
//           ...action.payload,
//         ],
//       };

//     case "search/setIsError":
//       return {
//         ...state,
//         isError: action.payload,
//       };

//     case "search/setPage":
//       return {
//         ...state,
//         page: action.payload,
//       };

//     case "search/incrementPage":
//       return {
//         ...state,
//         page: state.page + 1,
//       };

//     case "search/setTotalPages":
//       return {
//         ...state,
//         totalPages: action.payload,
//       };

//     case "search/setIsAutoLoad":
//       return {
//         ...state,
//         isAutoLoad: action.payload,
//       };

//     default:
//       return state;
//   }
// }

// //action creators
// export const setIsLoading = (isLoading) => {
//   return {
//     type: "search/setIsLoading",
//     payload: isLoading,
//   };
// };

// export const setSearchMedia = (searchMedia) => {
//   return {
//     type: "search/setSearchMedia",
//     payload: searchMedia,
//   };
// };

// export const appendSearchMedia = (searchMedia) => {
//   return {
//     type: "search/appendSearchMedia",
//     payload: searchMedia,
//   };
// };

// export const setIsError = (isError) => {
//   return { type: "search/setIsError", payload: isError };
// };

// export const setPage = (page) => {
//   return { type: "search/setPage", payload: page };
// };

// export const incrementPage = () => {
//   return { type: "search/incrementPage" };
// };

// export const setTotalPages = (totalPages) => {
//   return {
//     type: "search/setTotalPages",
//     payload: totalPages,
//   };
// };

// export const setIsAutoLoad = (isAutoLoad) => {
//   return {
//     type: "search/setIsAutoLoad",
//     payload: isAutoLoad,
//   };
// };

// //thunk
// export function fetchSearchMediaData({
//   signal,
//   pageNumber = 1,
//   append = false,
//   searchInput,
//   setHasFetchStarted,
//   isTopRatedOn,
//   setHasSearched,
// }) {
//   return async function (dispatch) {
//     const token = import.meta.env.VITE_TMDB_API_TOKEN;

//     dispatch(setIsError(false));
//     dispatch(setIsLoading(true));

//     const options = {
//       method: "GET",
//       headers: {
//         accept: "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       signal: signal,
//     };

//     try {
//       if (searchInput.trim().length >= 3) {
//         setHasFetchStarted(true);

//         if (!append) {
//           dispatch(setPage(pageNumber));
//           dispatch(setIsAutoLoad(false));
//         }

//         const [movieData, tvData] = await Promise.all([
//           fetchSearchData(
//             searchInput,
//             pageNumber,
//             "movie",
//             options,
//           ),
//           fetchSearchData(
//             searchInput,
//             pageNumber,
//             "tv",
//             options,
//           ),
//         ]);

//         const combinedResults = [
//           ...(movieData.results?.map((item) => ({
//             ...item,
//             media_type: "movie",
//           })) || []),
//           ...(tvData.results?.map((item) => ({
//             ...item,
//             media_type: "tv",
//           })) || []),
//         ];

//         let sorted = [];

//         if (isTopRatedOn) {
//           // sort by top rated
//           sorted = [...combinedResults].sort((a, b) => {
//             const ratingA = a.vote_average || a.score || 0;
//             const ratingB = b.vote_average || b.score || 0;
//             return ratingB - ratingA; // highest rating first
//           });
//         } else {
//           sorted = combinedResults;
//         }

//         dispatch(
//           setTotalPages(
//             Math.max(
//               movieData.total_pages,
//               tvData.total_pages,
//             ),
//           ),
//         );

//         const detailedResults = await Promise.all(
//           sorted.map((item) =>
//             fetchDetails(item, options, item.media_type),
//           ),
//         );

//         const finalResults =
//           detailedResults.filter(Boolean);

//         if (append) {
//           dispatch(appendSearchMedia(finalResults));
//         } else {
//           dispatch(setSearchMedia(finalResults));
//         }

//         setHasSearched(true);
//       } else {
//         dispatch(setPage(1));
//         dispatch(setIsAutoLoad(false));
//       }
//     } catch (e) {
//       if (e.name !== "AbortError") {
//         console.log(e.message);
//         dispatch(setIsError(true));
//       }
//     } finally {
//       if (!signal.aborted) {
//         dispatch(setIsLoading(false));
//       }
//     }
//   };
// }
