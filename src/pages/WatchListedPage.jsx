import CardGridContainer from "../components/presentational/CardGridContainer";
import MediaStatusCard from "../components/presentational/MediaStatusCard";
import CardSkeleton from "../components/ui/CardSkeleton";
import Error from "../components/presentational/Error";
import TopRatedFilterTag from "../components/presentational/TopRatedFilterTag";
import MediaStatusMessage from "../components/presentational/MediaStatusMessage";

import { useMediaStatus } from "../hooks/useMediaStatus";
import { useGetMediaStatus } from "../hooks/useGetMediaStatus";
import { useGenres } from "../contexts/useGenresContext";

function WatchListedPage() {
  const {
    media,
    isLoading,
    isError,
    skeletonCount,
    setFilterMedia,
  } = useGetMediaStatus("watchlisted");
  const { setIsTopRatedOn, isTopRatedOn } = useGenres();
  const { setMediaStatus } = useMediaStatus();

  return (
    <>
      <TopRatedFilterTag
        isTopRatedOn={isTopRatedOn}
        isError={isError}
        setIsTopRatedOn={setIsTopRatedOn}
      />
      <CardGridContainer
        hasData={media?.length > 0}
        isError={isError}
        isMediaStatus={true}
      >
        {!isError &&
          !isLoading &&
          media?.map((media) => {
            return (
              <MediaStatusCard
                setMediaStatus={setMediaStatus}
                key={media.id || media.mal_id}
                media={media}
                filter={setFilterMedia}
                mediaStatusType="watchlisted"
              />
            );
          })}
        {isLoading &&
          Array.from({ length: skeletonCount }).map(
            (_, i) => (
              <CardSkeleton key={`skeleton-${i}`} />
            ),
          )}
      </CardGridContainer>
      {isError && (
        <div className="flex h-[65vh] items-center justify-center text-[1.1rem]">
          <Error />
        </div>
      )}

      {!isError && media?.length === 0 && (
        <div className="flex h-[65vh] items-center justify-center text-[1.1rem]">
          <MediaStatusMessage statusType={"watchlist"} />
        </div>
      )}
    </>
  );
}

export default WatchListedPage;
