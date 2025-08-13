import CardGridContainer from "@/components/ui/layouts/CardGridContainer";
import MediaCard from "@/components/ui/organisms/MediaCard";
import Error from "@/components/ui/molecules/Error";
import CardSkeleton from "@/components/ui/molecules/CardSkeleton";
import TopRatedFilterTag from "@/components/ui/molecules/TopRatedFilterTag";
import GenresFilterTag from "@/components/ui/molecules/GenresFilterTag";

import { useGenres } from "@/contexts/GenresContext";
import { useMediaStatus } from "@/hooks/media/useMediaStatus";
import { useAnimes } from "@/features/animes";

function AnimesPage() {
  const {
    animes,
    isLoading,
    isError,
    loadNextAnimePage,
    isAutoLoad,
    initiateAutoLoad,
    page,
    totalPages,
  } = useAnimes();
  const {
    setIsTopRatedOn,
    isTopRatedOn,
    jaikanGenre,
    setJaikanGenre,
  } = useGenres();

  const { setMediaStatus } = useMediaStatus(animes);

  return (
    <>
      <div className="flex justify-end">
        <TopRatedFilterTag
          isTopRatedOn={isTopRatedOn}
          isError={isError}
          setIsTopRatedOn={setIsTopRatedOn}
        />
        <GenresFilterTag
          isError={isError}
          genre={jaikanGenre}
          setGenre={setJaikanGenre}
          type={"Jaikan: "}
        />
      </div>

      <CardGridContainer
        hasData={animes?.length > 0}
        isLoading={isLoading}
        isError={isError}
        onLoadMore={loadNextAnimePage}
        isAutoLoad={isAutoLoad}
        initiateAutoLoad={initiateAutoLoad}
        isPageLimitExceeded={page === totalPages}
        jaikan={true}
      >
        {animes?.map((anime) => (
          <MediaCard
            key={anime.mal_id}
            media={anime}
            setMediaStatus={setMediaStatus}
          />
        ))}
        {isLoading &&
          Array.from({ length: 25 }).map((_, i) => (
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

export default AnimesPage;
