import {
  fetchTopMovies,
  fetchMoviesByGenre,
  fetchMovieDetails,
} from "@/features/movies/services/movieServices";

import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
} from "@reduxjs/toolkit";

const initialState = {
  movieList: [],
  isLoading: false,
  isError: false,
  page: 1,
  isAutoLoad: false,
  totalPages: null,
};

//thunk
export const fetchMoviesData = createAsyncThunk(
  "movies/fetchMoviesData",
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
      signal,
    };

    try {
      const data = genre
        ? await fetchMoviesByGenre({
            genreId: genre.id,
            page,
            filter: topRatedPlusGenre,
            options,
          })
        : await fetchTopMovies({
            filter: topRatedFilter,
            options,
            page,
          });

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

      return {
        total_pages: data.total_pages,
        detailedMovies: detailedMovies.filter(Boolean),
      };
    } catch (err) {
      if (err.name !== "AbortError") {
        console.log(err.message);
        return rejectWithValue({ message: err.message });
      }
    }
  },
);

const moviesSlice = createSlice({
  name: "movies",
  initialState,
  reducers: {
    setMovieList(state, action) {
      state.movieList = action.payload;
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
      .addCase(fetchMoviesData.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(
        fetchMoviesData.fulfilled,
        (state, action) => {
          if (!action.payload) return;

          state.totalPages = action.payload?.total_pages;
          state.movieList = [
            ...state.movieList,
            ...action.payload.detailedMovies,
          ];

          state.isLoading = false;
        },
      )
      .addCase(fetchMoviesData.rejected, (state) => {
        state.isError = true;
        state.isLoading = false;
      });
  },
});

export const {
  setIsAutoLoad,
  setPage,
  incrementPage,
  setMovieList,
} = moviesSlice.actions;

export default moviesSlice.reducer;
