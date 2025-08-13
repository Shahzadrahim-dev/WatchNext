import MediaCard from "@/components/ui/organisms/MediaCard";
import CardGridContainer from "@/components/ui/layouts/CardGridContainer";
import Error from "@/components/ui/molecules/Error";
import CardSkeleton from "@/components/ui/molecules/CardSkeleton";
import filmSVG from "@/assets/icons/film.svg";
import TopRatedFilterTag from "@/components/ui/molecules/TopRatedFilterTag";

import { useMediaStatus } from "@/hooks/media/useMediaStatus";
import { useSearch } from "@/features/search";
import { useGenres } from "@/contexts/GenresContext";
import { useSearchMedia } from "@/features/search";

function SearchResultPage() {
  const {
    searchMedia,
    isLoading,
    isError,
    getSearchMediaNextPage,
    isAutoLoad,
    initiateAutoLoad,
    totalPages,
    page,
  } = useSearchMedia();

  const { setMediaStatus } = useMediaStatus();

  const { hasSearched, searchInput } = useSearch();
  const { setIsTopRatedOn, isTopRatedOn } = useGenres();

  const showSkeleton =
    isLoading ||
    (!hasSearched &&
      !isError &&
      searchInput.trim().length >= 3);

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
        onLoadMore={getSearchMediaNextPage}
        isLoading={isLoading}
        isError={isError}
        hasData={searchMedia?.length > 0}
        isAutoLoad={isAutoLoad}
        initiateAutoLoad={initiateAutoLoad}
        isPageLimitExceeded={page === totalPages}
        isSearchValid={searchInput.trim().length >= 3}
        margin={true}
      >
        {searchMedia?.map((media) => (
          <MediaCard
            key={media.id}
            media={media}
            setMediaStatus={setMediaStatus}
          />
        ))}
        {showSkeleton &&
          Array.from({ length: 20 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
      </CardGridContainer>

      {!showSkeleton &&
        !isLoading &&
        !isError &&
        searchMedia.length === 0 && (
          <div
            className="flex flex-col h-[55vh] items-center justify-center
              text-[1.1rem]"
          >
            <img src={filmSVG} className="h-25 w-25" />
            <h2>No results found.</h2>
          </div>
        )}

      {isError && (
        <div className="flex h-[65vh] items-center justify-center text-[1.1rem]">
          <Error />
        </div>
      )}
    </>
  );
}

export default SearchResultPage;
