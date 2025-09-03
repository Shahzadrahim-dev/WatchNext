import { useEffect, useState } from "react";

import CardGridContainer from "@/components/ui/layouts/CardGridContainer";
import MediaCard from "@/components/ui/organisms/MediaCard";
import Error from "@/components/ui/molecules/Error";
import CardSkeleton from "@/components/ui/molecules/CardSkeleton";
import TopRatedFilterTag from "@/components/ui/molecules/TopRatedFilterTag";
import GenresFilterTag from "@/components/ui/molecules/GenresFilterTag";
import filmSVG from "@/assets/icons/film.svg";

import { useTVShows } from "@/features/tvshows//hooks/useTVShows";
import { useGenres } from "@/contexts/GenresContext";
import { useMediaStatus } from "@/hooks/media/useMediaStatus";

function TVShowsPage() {
  // this state is to prevent a flicker when switching genres
  const [toDisplayMessage, setToDisplayMessage] =
    useState("on");

  const {
    tvShows,
    isLoading,
    isError,
    loadNextTVShowPage,
    isAutoLoad,
    initiateAutoLoad,
    page,
    totalPages,
  } = useTVShows();

  const { setIsTopRatedOn, isTopRatedOn, genre, setGenre } =
    useGenres();

  const { setMediaStatus } = useMediaStatus();

  useEffect(() => {
    if (tvShows.length > 0) {
      setToDisplayMessage("off");
    }
  }, [tvShows.length]);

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
          genre={genre}
          setGenre={setGenre}
          type={"TMDB: "}
        />
      </div>
      <CardGridContainer
        onLoadMore={loadNextTVShowPage}
        isLoading={isLoading}
        isError={isError}
        hasData={tvShows.length > 0}
        isAutoLoad={isAutoLoad}
        initiateAutoLoad={initiateAutoLoad}
        isPageLimitExceeded={page === totalPages}
      >
        {tvShows?.map((tvShow) => {
          return (
            <MediaCard
              key={tvShow.id}
              media={tvShow}
              setMediaStatus={setMediaStatus}
            />
          );
        })}

        {genre?.type === "Movie" ||
          (isLoading &&
            Array.from({ length: 20 }).map((_, i) => (
              <CardSkeleton key={i} />
            )))}
      </CardGridContainer>

      {isError && (
        <div className="flex h-[65vh] items-center justify-center text-[1.1rem]">
          <Error />
        </div>
      )}

      {genre?.type === "Movie" &&
      toDisplayMessage === "on" ? (
        <div
          className="flex flex-col h-[55vh] items-center justify-center
            text-[1.1rem]"
        >
          <img src={filmSVG} className="h-25 w-25" />
          <p>{`The ${genre.name} genre is a movie-specific genre.`}</p>
        </div>
      ) : (
        ""
      )}
    </>
  );
}

export default TVShowsPage;
