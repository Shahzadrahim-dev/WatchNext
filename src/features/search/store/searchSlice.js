import {
  fetchDetails,
  fetchSearchData,
} from "@/features/search/services/searchServices";

import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
} from "@reduxjs/toolkit";

// const initialState = {
//   isLoading: false,
//   searchMedia: [],
//   isError: false,
//   page: 1,
//   totalPages: null,
//   isAutoLoad: false,
// };

const searchAdapter = createEntityAdapter({
  selectId: (media) => media.id,
});

const initialState = searchAdapter.getInitialState({
  isLoading: false,
  isError: false,
  page: 1,
  totalPages: null,
  isAutoLoad: false,
});

export const fetchSearchMediaData = createAsyncThunk(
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

        const detailedResults = await Promise.all(
          sorted.map((item) =>
            fetchDetails(item, options, item.media_type),
          ),
        );

        const finalResults =
          detailedResults.filter(Boolean);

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
    } catch (err) {
      if (err.name !== "AbortError") {
        console.log(err.message);
        return rejectWithValue({ message: err.message });
      }
    } finally {
      if (!signal.aborted) {
        dispatch(setIsLoading(false));
      }
    }
  },
);

const searchMediaSlice = createSlice({
  name: "searchMedia",
  initialState,
  reducers: {
    setIsLoading(state, action) {
      state.isLoading = action.payload;
    },
    setSearchMedia(state, action) {
      // state.searchMedia = action.payload;
      searchAdapter.setAll(state, action.payload);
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
          if (!action.payload) return;

          if (action.payload.append) {
            // state.searchMedia = [
            //   ...state.searchMedia,
            //   ...action.payload.searchMedia,
            // ];

            searchAdapter.addMany(
              state,
              action.payload.searchMedia,
            );
          } else {
            // state.searchMedia = action.payload.searchMedia;
            searchAdapter.setAll(
              state,
              action.payload.searchMedia,
            );
          }

          state.totalPages = action.payload.totalPages;
          state.isLoading = false;
        },
      )
      .addCase(fetchSearchMediaData.rejected, (state) => {
        state.isLoading = false;
        state.isError = true;
      });
  },
});

export const {
  setIsLoading,
  setPage,
  setIsAutoLoad,
  incrementPage,
  setSearchMedia,
} = searchMediaSlice.actions;

export default searchMediaSlice.reducer;

export const selectSearchState = (state) => state.search;
export const { selectAll: selectAllSearchMedia } =
  searchAdapter.getSelectors((state) => state.search);
