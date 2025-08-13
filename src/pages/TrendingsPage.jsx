import CardGridContainer from "@/components/ui/layouts/CardGridContainer";
import MediaCard from "@/components/ui/organisms/MediaCard";
import Error from "@/components/ui/molecules/Error";
import CardSkeleton from "@/components/ui/molecules/CardSkeleton";
import TopRatedFilterTag from "@/components/ui/molecules/TopRatedFilterTag";

import { useTrending } from "@/features/trending/";
import { useGenres } from "@/contexts/GenresContext";
import { useMediaStatus } from "@/hooks/media/useMediaStatus";

function TrendingsPage() {
  const {
    trendings,
    isLoading,
    isError,
    getNextTrendingsPage,
    isAutoLoad,
    initiateAutoLoad,
    totalPages,
    page,
  } = useTrending();

  const { setIsTopRatedOn, isTopRatedOn } = useGenres();
  const { setMediaStatus } = useMediaStatus();

  return (
    <>
      <div className="flex justify-end">
        <TopRatedFilterTag
          isTopRatedOn={isTopRatedOn}
          isError={isError}
          setIsTopRatedOn={setIsTopRatedOn}
        />
      </div>

      <CardGridContainer
        hasData={trendings?.length > 0}
        isLoading={isLoading}
        isError={isError}
        onLoadMore={getNextTrendingsPage}
        isAutoLoad={isAutoLoad}
        initiateAutoLoad={initiateAutoLoad}
        margin={true}
        isPageLimitExceeded={page === totalPages}
      >
        {trendings?.map((trending) => (
          <MediaCard
            key={trending.id}
            media={trending}
            setMediaStatus={setMediaStatus}
          />
        ))}

        {isLoading &&
          Array.from({ length: 20 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
      </CardGridContainer>

      {isError && (
        <div className="flex h-[65vh] items-center justify-center text-[1.1rem]">
          <Error />
        </div>
      )}
    </>
  );
}

export default TrendingsPage;
