import { useEffect, useReducer, useCallback } from "react";
import { useGenres } from "../contexts/useGenresContext";

// this component is to retrieve data from LS to show what movies have they favorited, watchlisted or watched

const initialState = {
  media: [],
  isLoading: false,
  isError: false,
  skeletonCount: 0,
};

function getMediaStatusReducer(state, action) {
  switch (action.type) {
    case "setFilterMedia":
      return {
        ...state,
        media: state.media.filter(
          (item) =>
            item.id !== action.payload &&
            item.mal_id !== action.payload,
        ),
      };
    case "setMedia":
      return {
        ...state,
        media: action.payload,
      };
    case "setIsLoading": {
      return {
        ...state,
        isLoading: action.payload,
      };
    }
    case "setIsError":
      return {
        ...state,
        isError: action.payload,
      };
    case "setSkeletonCount":
      return {
        ...state,
        skeletonCount: action.payload,
      };
    default:
      throw new Error("unknown action");
  }
}

export function useGetMediaStatus(statusType) {
  const [
    { media, isLoading, isError, skeletonCount },
    dispatch,
  ] = useReducer(getMediaStatusReducer, initialState);
  const { isTopRatedOn } = useGenres();

  const setMedia = useCallback((media) => {
    dispatch({ type: "setMedia", payload: media });
  }, []);

  const setIsLoading = useCallback((isLoading) => {
    dispatch({
      type: "setIsLoading",
      payload: isLoading,
    });
  }, []);

  const setIsError = useCallback((isError) => {
    dispatch({ type: "setIsError", payload: isError });
  }, []);

  const setFilterMedia = useCallback((mediaId) => {
    dispatch({ type: "setFilterMedia", payload: mediaId });
  }, []);

  const setSkeletonCount = useCallback((skeletonCount) => {
    dispatch({
      type: "setSkeletonCount",
      payload: skeletonCount,
    });
  }, []);

  useEffect(() => {
    const statusMap = {
      favorites: "isFavorited",
      watched: "isWatched",
      watchlisted: "isWatchlisted",
    };

    const statusKey = statusMap[statusType];
    const controller = new AbortController();

    let latestData = {};
    try {
      const stored = localStorage.getItem("mediaStatus");
      latestData =
        stored !== null ? JSON.parse(stored) : {};
    } catch (err) {
      console.error(err);
    }

    const ids = Object.entries(latestData).map((item) => {
      if (item[1][statusKey] === true) {
        if (item[1].isAnime === true) {
          return {
            id: Number(item[0]),
            isAnime: true,
            isTVShow: false,
          };
        } else if (item[1].isTVShow === true) {
          return {
            id: Number(item[0]),
            isAnime: false,
            isTVShow: true,
          };
        } else {
          return {
            id: Number(item[0]),
            isAnime: false,
            isTVShow: false,
          };
        }
      } else {
        return null;
      }
    });

    const filteredIds = ids.filter((item) => item !== null);
    setSkeletonCount(filteredIds.length);

    async function getMedia() {
      const token = import.meta.env.VITE_TMDB_API_TOKEN;
      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      };

      setIsError(false);
      setIsLoading(true);

      const fetchedData = await Promise.all(
        filteredIds.map(async (item) => {
          try {
            if (item.isAnime === true) {
              const res = await fetch(
                `https://api.jikan.moe/v4/anime/${item.id}`,
                { signal: controller.signal },
              );
              if (!res.ok)
                throw new Error("unable to fetch");
              return await res.json();
            } else if (item.isTVShow === true) {
              const res = await fetch(
                `https://api.themoviedb.org/3/tv/${item.id}`,
                options,
              );
              if (!res.ok) throw new Error("unable fetch");
              return await res.json();
            } else {
              const res = await fetch(
                `https://api.themoviedb.org/3/movie/${item.id}`,
                options,
              );
              if (!res.ok) throw new Error("unable fetch");
              return await res.json();
            }
          } catch (err) {
            if (err.name !== "AbortError") {
              console.log(err.message);
              setIsError(true);
            }
          }
        }),
      );

      const flattenedData = fetchedData.map((item) => {
        if (item?.data) {
          return item.data;
        } else {
          return item;
        }
      });

      let sorted = [];
      if (isTopRatedOn) {
        // sort by top rated
        sorted = [...flattenedData].sort((a, b) => {
          const ratingA = a.vote_average || a.score || 0;
          const ratingB = b.vote_average || b.score || 0;
          return ratingB - ratingA; // highest rating first
        });
      } else {
        sorted = flattenedData;
      }

      setMedia(sorted.filter(Boolean));
      if (!controller.signal.aborted) setIsLoading(false);
    }
    getMedia();

    return () => {
      controller.abort();
    };
  }, [
    isTopRatedOn,
    setIsError,
    setIsLoading,
    setMedia,
    setSkeletonCount,
    statusType,
  ]);

  return {
    media,
    setMedia,
    isLoading,
    isError,
    skeletonCount,
    setFilterMedia,
  };
}
