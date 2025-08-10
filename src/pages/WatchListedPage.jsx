import CardGridContainer from "@/components/ui/layouts/CardGridContainer";
import MediaStatusCard from "@/components/ui/organisms/MediaStatusCard";
import CardSkeleton from "@/components/ui/molecules/CardSkeleton";
import Error from "@/components/ui/molecules/Error";
import TopRatedFilterTag from "@/components/ui/molecules/TopRatedFilterTag";
import MediaStatusMessage from "@/components/ui/molecules/MediaStatusMessage";

import { useMediaStatus } from "@/hooks/media/useMediaStatus";
import { useGetMediaStatus } from "@/hooks/media/useGetMediaStatus";
import { useGenres } from "@/contexts/GenresContext";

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
