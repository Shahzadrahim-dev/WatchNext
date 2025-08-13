import {
  applyMiddleware,
  createStore,
  combineReducers,
} from "redux";
import { thunk } from "redux-thunk";
import logger from "redux-logger";

import animesReducer from "@/features/animes/store/animesSlice";
import moviesReducer from "@/features/movies/store/moviesSlice";
import searchMediaReducer from "@/features/search/store/searchSlice";
import trendingsReducer from "@/features/trending/store/trendingsSlice";

const rootReducer = combineReducers({
  animes: animesReducer,
  movies: moviesReducer,
  search: searchMediaReducer,
  trendings: trendingsReducer,
});

const store = createStore(
  rootReducer,
  applyMiddleware(thunk, logger),
);

export default store;
