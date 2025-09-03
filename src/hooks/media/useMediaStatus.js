import { useState, useEffect } from "react";

// this component is for updating status when you click favorite, watchlist or watchedlist buttons on media cards
function useMediaStatus() {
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
