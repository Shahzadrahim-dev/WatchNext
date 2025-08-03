import { useEffect, useState } from "react";

import CardGridContainer from "../components/presentational/CardGridContainer";
import MediaCard from "../components/presentational/MediaCard";
import Error from "../components/presentational/Error";
import CardSkeleton from "../components/ui/CardSkeleton";
import TopRatedFilterTag from "../components/presentational/TopRatedFilterTag";
import GenresFilterTag from "../components/presentational/GenresFilterTag";
import filmSVG from "../assets/film.svg";

import { useTVShows } from "../hooks/useTVShows";
import { useGenres } from "../contexts/useGenresContext";
import { useMediaStatus } from "../hooks/useMediaStatus";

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
    setIsAutoLoad,
    page,
    totalPages,
  } = useTVShows();

  const { setIsTopRatedOn, isTopRatedOn, genre, setGenre } =
    useGenres();

  const { setMediaStatus } = useMediaStatus(tvShows);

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
        setIsAutoLoad={setIsAutoLoad}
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
