import { useEffect, useCallback } from "react";
import { useGenres } from "@/contexts/GenresContext";
import { useDispatch, useSelector } from "react-redux";
import {
  setTrendings,
  setPage,
  incrementPage,
  setIsAutoLoad,
  fetchTrendingsData,
  selectTrendingsState,
  selectAllTrendings,
} from "@/features/trending/store/trendingsSlice";

export function useTrending() {
  const { isTopRatedOn } = useGenres();
  const dispatch = useDispatch();

  const {
    isLoading,
    isError,
    page,
    isAutoLoad,
    totalPages,
  } = useSelector(selectTrendingsState);
  const trendings = useSelector(selectAllTrendings);

  const fetchTrendings = useCallback(
    function (signal) {
      dispatch(
        fetchTrendingsData({ signal, page, isTopRatedOn }),
      );
    },
    [dispatch, isTopRatedOn, page],
  );

  useEffect(() => {
    dispatch(setTrendings([]));
    dispatch(setPage(1));
  }, [dispatch, isTopRatedOn]);

  useEffect(
    function () {
      const controller = new AbortController();
      fetchTrendings(controller.signal);
      return () => {
        controller.abort();
      };
    },
    [fetchTrendings],
  );

  function getNextTrendingsPage() {
    dispatch(incrementPage());
  }
  function initiateAutoLoad() {
    dispatch(setIsAutoLoad(true));
  }
  return {
    trendings,
    isLoading,
    isError,
    getNextTrendingsPage,
    isAutoLoad,
    initiateAutoLoad,
    totalPages,
    page,
  };
}
