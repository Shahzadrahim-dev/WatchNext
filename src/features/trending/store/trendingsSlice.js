import {
  fetchDetails,
  fetchTrendingsMedia,
} from "@/features/trending/services/trendingServices";

import {
  createAsyncThunk,
  createSlice,
  createEntityAdapter,
} from "@reduxjs/toolkit";

// const initialState = {
//   trendings: [],
//   isLoading: false,
//   isError: false,
//   page: 1,
//   isAutoLoad: false,
//   totalPages: null,
// };

const trendingsAdapter = createEntityAdapter({
  selectId: (trending) => trending.id,
});

const initialState = trendingsAdapter.getInitialState({
  isLoading: false,
  isError: false,
  page: 1,
  isAutoLoad: false,
  totalPages: null,
});

export const fetchTrendingsData = createAsyncThunk(
  "trendings/fetchTrendingsData",
  async (
    { signal, page, isTopRatedOn },
    { rejectWithValue },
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
      let data = await fetchTrendingsMedia(page, options);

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

      return {
        totalPages: data.total_pages,
        trendings: sorted.filter(Boolean),
      };
    } catch (err) {
      if (err.name !== "AbortError") {
        console.log(err.message);
        return rejectWithValue({ message: err.message });
      }
    }
  },
);

const trendingsSlice = createSlice({
  name: "trendings",
  initialState,
  reducers: {
    setTrendings: function (state, action) {
      // state.trendings = action.payload;
      trendingsAdapter.setAll(state, action.payload);
    },
    setPage: function (state, action) {
      state.page = action.payload;
    },
    incrementPage: function (state) {
      state.page += 1;
    },
    setIsAutoLoad: function (state, action) {
      state.isAutoLoad = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTrendingsData.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(
        fetchTrendingsData.fulfilled,
        (state, action) => {
          if (!action.payload) return;

          // state.trendings = [
          //   ...state.trendings,
          //   ...action.payload.trendings,
          // ];

          trendingsAdapter.addMany(
            state,
            action.payload.trendings,
          );

          state.totalPages = action.payload.totalPages;
          state.isLoading = false;
        },
      )
      .addCase(fetchTrendingsData.rejected, (state) => {
        state.isError = true;
        state.isLoading = false;
      });
  },
});

export default trendingsSlice.reducer;
export const {
  setTrendings,
  setPage,
  incrementPage,
  setIsAutoLoad,
} = trendingsSlice.actions;

export const selectTrendingsState = (state) =>
  state.trendings;
export const { selectAll: selectAllTrendings } =
  trendingsAdapter.getSelectors((state) => state.trendings);
