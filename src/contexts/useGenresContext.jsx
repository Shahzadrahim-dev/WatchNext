import {
  createContext,
  useContext,
  useReducer,
  useCallback,
} from "react";

const initialState = {
  isTopRatedOn: false,
  genre: null,
  jaikanGenre: null,
};

function genresReducer(state, action) {
  switch (action.type) {
    case "setIsTopRatedOn":
      return { ...state, isTopRatedOn: action.payload };
    case "setGenre":
      return { ...state, genre: action.payload };
    case "setJaikanGenre":
      return { ...state, jaikanGenre: action.payload };
    default:
      throw new Error("Action unknown");
  }
}

const GenresContext = createContext();

function GenresContextProvider({ children }) {
  const [{ isTopRatedOn, genre, jaikanGenre }, dispatch] =
    useReducer(genresReducer, initialState);

  const setIsTopRatedOn = useCallback(
    (isTopRatedOn) =>
      dispatch({
        type: "setIsTopRatedOn",
        payload: isTopRatedOn,
      }),
    [],
  );

  const setGenre = useCallback(
    (genre) =>
      dispatch({ type: "setGenre", payload: genre }),
    [],
  );

  const setJaikanGenre = useCallback(
    (jaikanGenre) =>
      dispatch({
        type: "setJaikanGenre",
        payload: jaikanGenre,
      }),
    [],
  );

  return (
    <GenresContext.Provider
      value={{
        isTopRatedOn,
        setIsTopRatedOn,
        genre,
        setGenre,
        jaikanGenre,
        setJaikanGenre,
      }}
    >
      {children}
    </GenresContext.Provider>
  );
}

function useGenres() {
  const context = useContext(GenresContext);

  if (context === undefined) {
    throw new Error(
      "Error accessing context outside provider",
    );
  }

  return context;
}
export { GenresContextProvider, useGenres };
