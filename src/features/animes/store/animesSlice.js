import {
  fetchTopAnime,
  fetchAnimeByGenre,
} from "@/features/animes/services/animeServices";
import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
} from "@reduxjs/toolkit";

// const initialState = {
//   animes: [],
//   isError: false,
//   isLoading: false,
//   page: 1,
//   totalPages: null,
//   isAutoLoad: false,
// };

const animesAdapter = createEntityAdapter({
  selectId: (anime) => anime.mal_id,
});

const initialState = animesAdapter.getInitialState({
  isError: false,
  isLoading: false,
  page: 1,
  totalPages: null,
  isAutoLoad: false,
});

//thunk
export const fetchAnimeData = createAsyncThunk(
  "animes/fetchAnimeData",
  async (
    {
      jaikanGenre,
      page,
      topRatedFilter,
      topRatedPlusGenre,
      signal,
    },
    { rejectWithValue },
  ) => {
    try {
      const dataObj = jaikanGenre
        ? await fetchAnimeByGenre({
            genreId: jaikanGenre.mal_id,
            page,
            signal,
            filter: topRatedPlusGenre,
          })
        : await fetchTopAnime({
            page,
            signal,
            filter: topRatedFilter,
          });

      return dataObj;
    } catch (err) {
      if (err.name !== "AbortError") {
        console.log(err.message);
        return rejectWithValue({
          message: err.message,
        });
      }
    }
  },
);

const animesSlice = createSlice({
  name: "animes",
  initialState,
  reducers: {
    setAnimes(state, action) {
      // state.animes = action.payload;

      animesAdapter.setAll(state, action.payload);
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
      .addCase(fetchAnimeData.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(
        fetchAnimeData.fulfilled,
        (state, action) => {
          if (!action.payload) return;

          // state.animes = [
          //   ...state.animes,
          //   ...action.payload.data,
          // ];

          animesAdapter.addMany(state, action.payload.data);

          state.totalPages =
            action.payload.pagination?.last_visible_page;
          state.isLoading = false;
        },
      )
      .addCase(fetchAnimeData.rejected, (state) => {
        state.isError = true;
        state.isLoading = false;
      });
  },
});

export const {
  setPage,
  incrementPage,
  setIsAutoLoad,
  setAnimes,
} = animesSlice.actions;

export default animesSlice.reducer;

export const { selectAll: selectAllAnimes } =
  animesAdapter.getSelectors((state) => state.animes);
export const selectAnimesState = (state) => state.animes;
