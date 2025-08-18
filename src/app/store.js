import { configureStore } from "@reduxjs/toolkit";

import animesReducer from "@/features/animes/store/animesSlice";
import moviesReducer from "@/features/movies/store/moviesSlice";
import searchMediaReducer from "@/features/search/store/searchSlice";
import trendingsReducer from "@/features/trending/store/trendingsSlice";

const store = configureStore({
  reducer: {
    animes: animesReducer,
    movies: moviesReducer,
    search: searchMediaReducer,
    trendings: trendingsReducer,
  },
});

export default store;
