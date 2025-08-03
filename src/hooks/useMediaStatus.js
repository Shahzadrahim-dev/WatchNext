import { useState, useEffect } from "react";

function useMediaStatus({ media }) {
  console.log("hi");
  const [mediaStatus, setMediaStatus] = useState(() => {
    try {
      const item = localStorage.getItem("mediaStatus");
      return item !== null ? JSON.parse(item) : {};
    } catch (err) {
      console.error(err);
      return {};
    }
  });

  useEffect(() => {
    const initialMovieStatus = {};
    if (
      Object.keys(mediaStatus).length === 0 &&
      media?.length > 0
    ) {
      for (const media of media) {
        initialMovieStatus[media.id] = {
          isWatched: false,
          isFavorited: false,
          isWatchListed: false,
          isAnime: media.mal_id ? true : false,
          isTVShow: media?.number_of_seasons ? true : false,
        };
      }

      setMediaStatus(initialMovieStatus);
    }
  }, [mediaStatus, media]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "mediaStatus",
        JSON.stringify(mediaStatus),
      );
    } catch (e) {
      console.error(
        "Failed to sync mediaState to localStorage",
        e,
      );
    }
  }, [mediaStatus]);
  return { setMediaStatus };
}

export { useMediaStatus };
