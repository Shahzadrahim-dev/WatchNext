import { useEffect, useCallback } from "react";
import { useSearch } from "@/features/search";
import { useGenres } from "@/contexts/GenresContext";
import { useDispatch, useSelector } from "react-redux";
import {
  setSearchMedia,
  incrementPage,
  setIsAutoLoad,
  fetchSearchMediaData,
  selectAllSearchMedia,
  selectSearchState,
} from "@/features/search/store/searchSlice";

export function useSearchMedia() {
  const { isTopRatedOn } = useGenres();
  const dispatch = useDispatch();
  const {
    isLoading,
    isError,
    page,
    totalPages,
    isAutoLoad,
  } = useSelector(selectSearchState);
  const searchMedia = useSelector(selectAllSearchMedia);

  const {
    searchInput,
    setHasSearched,
    setHasFetchStarted,
  } = useSearch();

  const fetchSearchMedia = useCallback(
    (signal, pageNumber, append) => {
      dispatch(
        fetchSearchMediaData({
          signal,
          pageNumber,
          append,
          searchInput,
          setHasFetchStarted,
          isTopRatedOn,
          setHasSearched,
        }),
      );
    },
    [
      dispatch,
      searchInput,
      setHasFetchStarted,
      isTopRatedOn,
      setHasSearched,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();

    dispatch(setSearchMedia([]));

    const debounce = setTimeout(() => {
      fetchSearchMedia(controller.signal, 1, false);
    }, 500);

    return () => {
      controller.abort();
      clearTimeout(debounce);
      setHasSearched(false);
    };
  }, [
    dispatch,
    fetchSearchMedia,
    searchInput,
    setHasSearched,
  ]);

  useEffect(() => {
    if (page === 1) return;
    const controller = new AbortController();
    fetchSearchMedia(controller.signal, page, true);
    return () => controller.abort();
  }, [page, fetchSearchMedia]);

  function getSearchMediaNextPage() {
    dispatch(incrementPage());
  }

  function initiateAutoLoad() {
    dispatch(setIsAutoLoad(true));
  }

  return {
    searchMedia,
    isError,
    isLoading,
    isAutoLoad,
    initiateAutoLoad,
    getSearchMediaNextPage,
    totalPages,
    page,
  };
}
