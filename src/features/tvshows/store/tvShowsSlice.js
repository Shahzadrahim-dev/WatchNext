import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
} from "@reduxjs/toolkit";

import {
  fetchTVShowsByGenre,
  fetchTopTVShows,
  fetchTVShowDetails,
} from "@/features/tvShows/services/tvShowServices";

export const fetchTVShowsData = createAsyncThunk(
  "tvShows/fetchTvShowsData",
  async (
    {
      signal,
      genre,
      topRatedFilter,
      topRatedPlusGenre,
      page,
    },
    { rejectWithValue },
  ) => {
    const token = import.meta.env.VITE_TMDB_API_TOKEN;

    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${token}`,
      },
      signal: signal,
    };

    try {
      let data = null;
      if (genre) {
        data = await fetchTVShowsByGenre({
          genreId: genre.id,
          filter: topRatedPlusGenre,
          page,
          options,
        });
      } else {
        data = await fetchTopTVShows({
          filter: topRatedFilter,
          page,
          options,
        });
      }

      const detailedData = await Promise.all(
        data.results.map(async (item) => {
          try {
            return await fetchTVShowDetails(
              item.id,
              options,
            );
          } catch (e) {
            console.log(e.message);
            return null;
          }
        }),
      );

      return {
        total_pages: data.total_pages,
        detailedData: detailedData.filter(Boolean),
      };
    } catch (e) {
      if (e.name !== "AbortError") {
        console.log(e.message);
        return rejectWithValue({ message: e.message });
      }
    }
  },
);

const tvShowsAdapter = createEntityAdapter({
  selectId: (tvShows) => tvShows.id,
});

const initialState = tvShowsAdapter.getInitialState({
  isLoading: false,
  isError: false,
  page: 1,
  totalPages: null,
  isAutoLoad: false,
});

const tvShowsSlice = createSlice({
  name: "tvShows",
  initialState,
  reducers: {
    setTVShows(state, action) {
      tvShowsAdapter.setAll(state, action.payload);
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    setIsAutoLoad(state, action) {
      state.isAutoLoad = action.payload;
    },
    incrementPage(state) {
      state.page += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTVShowsData.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(
        fetchTVShowsData.fulfilled,
        (state, action) => {
          if (!action.payload) return;

          tvShowsAdapter.addMany(
            state,
            action.payload.detailedData,
          );

          state.totalPages = action.payload?.total_pages;
          state.isLoading = false;
        },
      )
      .addCase(fetchTVShowsData.rejected, (state) => {
        state.isError = true;
        state.isLoading = false;
      });
  },
});

export const {
  setIsAutoLoad,
  setPage,
  incrementPage,
  setTVShows,
} = tvShowsSlice.actions;

export default tvShowsSlice.reducer;

export const selectTVShowState = (state) => state.tvShows;
export const { selectAll: selectAllTVShows } =
  tvShowsAdapter.getSelectors((state) => state.tvShows);
