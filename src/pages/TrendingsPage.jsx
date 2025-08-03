import CardGridContainer from "../components/presentational/CardGridContainer";
import MediaCard from "../components/presentational/MediaCard";
import Error from "../components/presentational/Error";
import CardSkeleton from "../components/ui/CardSkeleton";
import TopRatedFilterTag from "../components/presentational/TopRatedFilterTag";

import { useTrending } from "../hooks/useTrending";
import { useGenres } from "../contexts/useGenresContext";
import { useMediaStatus } from "../hooks/useMediaStatus";

function TrendingsPage() {
  const {
    trendings,
    isLoading,
    isError,
    getNextTrendingsPage,
    isAutoLoad,
    setIsAutoLoad,
    totalPages,
    page,
  } = useTrending();

  const { setIsTopRatedOn, isTopRatedOn } = useGenres();
  const { setMediaStatus } = useMediaStatus(trendings);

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
        setIsAutoLoad={setIsAutoLoad}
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
