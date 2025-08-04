import {
  createContext,
  useContext,
  useReducer,
  useCallback,
} from "react";

const SearchContext = createContext();

const initialState = {
  searchInput: "",
  hasSearched: false,
  hasFetchStarted: false,
};

function searchReducer(state, action) {
  switch (action.type) {
    case "setSearchInput":
      return { ...state, searchInput: action.payload };
    case "setHasSearched":
      return { ...state, hasSearched: action.payload };
    case "setHasFetchStarted":
      return { ...state, hasFetchStarted: action.payload };
    default:
      throw new Error("Action unknown");
  }
}

function SearchProvider({ children }) {
  const [
    { searchInput, hasSearched, hasFetchStarted },
    dispatch,
  ] = useReducer(searchReducer, initialState);

  const setSearchInput = useCallback(
    (searchInput) =>
      dispatch({
        type: "setSearchInput",
        payload: searchInput,
      }),
    [],
  );

  const setHasSearched = useCallback(
    (hasSearched) =>
      dispatch({
        type: "setHasSearched",
        payload: hasSearched,
      }),
    [],
  );

  const setHasFetchStarted = useCallback(
    (hasFetchStarted) =>
      dispatch({
        type: "setHasFetchStarted",
        payload: hasFetchStarted,
      }),
    [],
  );

  return (
    <SearchContext.Provider
      value={{
        searchInput,
        setSearchInput,
        hasSearched,
        setHasSearched,
        hasFetchStarted,
        setHasFetchStarted,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

function useSearch() {
  const context = useContext(SearchContext);
  if (context === undefined)
    throw new Error(
      "useSearch was used outside of the context provider",
    );
  return context;
}

export { SearchProvider, useSearch };
