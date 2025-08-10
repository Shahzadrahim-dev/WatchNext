import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Skeleton } from "@/components/ui/atoms/skeleton";
import { useSearchParams } from "react-router-dom";

import youtubePlay from "@/assets/icons/youtube-play.png";
import exclamation from "@/assets/icons/exclamation.svg";
import GenreTag from "@/components/ui/molecules/GenreTag";
import Credits from "@/components/ui/molecules/Credits";
import imageUnavailable from "@/assets/images/image-unavailable.png";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

function MediaDetailsPage() {
  const { id } = useParams();
  const [trailerKey, setTrailerKey] = useState(null);
  const [media, setMedia] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [credits, setCredits] = useState({});
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type"); // movie, tv or anime
  const [combinedData, setCombinedData] = useState({});

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();

    const token = import.meta.env.VITE_TMDB_API_TOKEN;
    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    };

    async function fetchDetailsAndTrailer() {
      setIsLoading(true);

      try {
        if (type === "movie" || type === "tv") {
          const [detailRes, videoRes, creditRes] =
            await Promise.all([
              fetch(
                `https://api.themoviedb.org/3/${type}/${id}?language=en-US`,
                options,
              ),

              fetch(
                `https://api.themoviedb.org/3/${type}/${id}/videos?language=en-US`,
                options,
              ),

              fetch(
                `https://api.themoviedb.org/3/${type}/${id}/credits`,
                options,
              ),
            ]);

          if (
            !detailRes.ok ||
            !videoRes.ok ||
            !creditRes.ok
          ) {
            throw new Error("One or more fetches failed");
          }

          const [mediaData, videosData, creditsData] =
            await Promise.all([
              detailRes.json(),
              videoRes.json(),
              creditRes.json(),
            ]);

          const title = mediaData?.title || mediaData?.name;
          const release_date =
            mediaData?.first_air_date ||
            mediaData?.release_date;

          const language = mediaData?.original_language;

          const numSeasonORduration =
            mediaData?.number_of_seasons ||
            mediaData?.runtime;

          const combined = {
            title,
            language,
            numSeasonORduration,
            release_date,
          };

          console.log(videosData);

          setCombinedData(combined);
          setMedia(mediaData);

          const stars = creditsData.cast
            .slice(0, 5)
            .map((actor) => actor.name);

          const producers = creditsData.crew
            .filter((crew) => crew.job === "Producer")
            .map((producer) => producer.name);

          const directors = creditsData.crew
            .filter((crew) => crew.job === "Director")
            .map((person) => person.name);

          const writers = creditsData.crew
            .filter(
              (crew) =>
                crew.job === "Writer" ||
                crew.job === "Screenplay" ||
                crew.job === "Story",
            )
            .map((person) => person.name);

          setCredits({
            stars: stars,
            producers: producers,
            directors: directors,
            writers: writers,
          });

          const trailer = videosData.results.find(
            (video) =>
              video.type === "Trailer" &&
              video.site === "YouTube",
          );

          if (trailer) {
            setTrailerKey(trailer.key);
          }
          // For anime
        } else if (type === "anime") {
          const res = await fetch(
            `https://api.jikan.moe/v4/anime/${id}`,
          );

          if (!res.ok) throw new Error("unable to fetch");
          const animeData = await res.json();

          const title =
            animeData.data?.title_english ||
            animeData.data?.title_japanese;
          const release_date_anime = animeData.data?.year;
          const type = animeData.data?.type;
          const rating = animeData.data?.rating;

          const combined = {
            title,
            release_date_anime,
            type,
            rating,
          };

          setCombinedData(combined);
          setMedia(animeData);

          const producers = animeData?.data?.producers.map(
            (producer) => producer.name,
          );

          const licensors = animeData?.data?.licensors.map(
            (licensor) => licensor.name,
          );

          const studios = animeData?.data?.studios.map(
            (studio) => studio.name,
          );

          setCredits({
            producers,
            licensors,
            studios,
          });
          const trailer =
            animeData.data?.trailer.youtube_id;

          if (trailer) {
            setTrailerKey(trailer);
          }
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(
            "Error fetching movie data:",
            error,
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchDetailsAndTrailer();

    return () => {
      controller.abort();
    };
  }, [id, type]);

  const youtubeThumbnail = `https://img.youtube.com/vi/${trailerKey}/hqdefault.jpg`;
  const trailerUrl = `https://www.youtube.com/embed/${trailerKey}?autoplay=1`;
  const genres = media?.genres || media?.data?.genres || [];

  return (
    <div className="pb-2 pt-3 px-4">
      {isLoading ? (
        <div>
          <Skeleton className="w-[15%] h-6 rounded-lg bg-gray-800 mb-[.6rem] mt-[.5rem]" />
          <div>
            <Skeleton className="mb-[.7rem] mt-[1px] h-4 w-[10%] bg-gray-800" />
          </div>
          <div className="flex gap-6">
            <Skeleton className="w-[214px] h-[315px] rounded-lg bg-gray-800" />
            <div className="flex-1">
              <Skeleton className="w-full h-[315px] rounded-lg bg-gray-800" />
            </div>
          </div>
        </div>
      ) : media ? (
        <div>
          <h1 className="text-[1.5rem] font-bold mb-[-3px]">
            {combinedData?.title
              ? combinedData.title
              : "Media Title Unavailable"}
          </h1>
          <div className="mb-[.7rem] mt-[1px]">
            <span className="text-[.8rem] text-[#AAA]">
              {combinedData?.release_date
                ? combinedData.release_date.slice(0, 4)
                : combinedData?.release_date_anime
                  ? combinedData.release_date_anime
                  : "N/A"}
            </span>
            <i
              className="mx-[6px] my-[3px] inline-block h-[4px] w-[4px] rounded-full
                bg-[#666]"
            ></i>
            <span className="text-[.8rem] text-[#AAA]">
              {combinedData?.language
                ? combinedData.language.toUpperCase()
                : combinedData?.type
                  ? combinedData.type
                  : "N/A"}
            </span>
            <i
              className="mx-[6px] my-[3px] inline-block h-[4px] w-[4px] rounded-full
                bg-[#666]"
            ></i>
            <span className="text-[.8rem] text-[#AAA]">
              {combinedData?.numSeasonORduration
                ? `${type === "tv" ? "SS " : ""}${combinedData.numSeasonORduration}${type === "movie" ? "m" : ""}`
                : combinedData?.rating
                  ? combinedData.rating
                  : "N/A"}
            </span>
          </div>
          <div className="flex gap-6">
            <div className="rounded-lg shadow-[0px_0px_8.93px_2.21px_rgba(79,79,98,1)]">
              <img
                src={
                  media?.poster_path
                    ? `${TMDB_IMAGE_BASE}${media?.poster_path}`
                    : media?.data?.images.jpg
                          .large_image_url
                      ? media?.data?.images.jpg
                          .large_image_url
                      : imageUnavailable
                }
                alt={
                  media?.title
                    ? media.title
                    : combinedData?.title
                }
                className="w-[214px] h-[315px] rounded-lg"
              />
            </div>

            <div className="flex-1">
              {trailerKey ? (
                showTrailer ? (
                  <iframe
                    width="100%"
                    height="315"
                    src={trailerUrl}
                    title="Movie Trailer"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    className="rounded-lg shadow-[0px_0px_8.93px_2.21px_rgba(79,79,98,1)]"
                  />
                ) : (
                  <div
                    className="relative cursor-pointer w-full h-[315px] rounded-lg
                      overflow-hidden
                      shadow-[0px_0px_8.93px_2.21px_rgba(79,79,98,1)]"
                    onClick={() => setShowTrailer(true)}
                  >
                    <img
                      src={youtubeThumbnail}
                      alt="Trailer thumbnail"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 flex items-center justify-center
                        bg-black/40"
                    >
                      <div className="text-white">
                        <img
                          src={youtubePlay}
                          className="h-13"
                        />
                      </div>
                    </div>
                  </div>
                )
              ) : (
                <div
                  className="flex gap-1 justify-center items-center h-[315px]
                    bg-[#101215] rounded-lg"
                >
                  <img src={exclamation} className="h-11" />
                  <p className="text-[1.25rem]">
                    No trailer available.
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2 mt-[1.7rem] mb-[1rem]">
            {genres?.map((genre) => {
              return (
                <GenreTag
                  key={genre.id}
                  genreName={genre.name}
                  className="border-1 rounded-full px-3 py-[1px] text-[.875rem]
                    border-[#77706B]"
                />
              );
            })}
          </div>

          <div className="w-[65ch]">
            <p>
              {media?.overview
                ? media.overview
                : media?.data?.synopsis
                  ? media.data.synopsis
                  : "Overview is unavailable for this movie."}
            </p>
          </div>

          <div className="mt-[1.2rem]">
            {credits?.stars?.length ? (
              <Credits
                credits={credits}
                type="stars"
                singular="Star:"
                plural="Stars:"
              />
            ) : (
              ""
            )}

            {credits?.producers?.length ? (
              <Credits
                credits={credits}
                type="producers"
                singular="Producer:"
                plural="Producers:"
              />
            ) : (
              ""
            )}

            {credits?.directors?.length ? (
              <Credits
                credits={credits}
                type="directors"
                singular="Director:"
                plural="Directors: "
              />
            ) : (
              ""
            )}
            {credits?.writers?.length ? (
              <Credits
                credits={credits}
                type="writers"
                singular="Writer:"
                plural="Writers: "
              />
            ) : (
              ""
            )}
            {credits?.licensors?.length ? (
              <Credits
                credits={credits}
                type="licensors"
                singular="Licensor:"
                plural="Licensors: "
              />
            ) : (
              ""
            )}
            {credits?.studios?.length ? (
              <Credits
                credits={credits}
                type="studios"
                singular="Studio:"
                plural="Studios: "
              />
            ) : (
              ""
            )}
          </div>
        </div>
      ) : (
        ""
      )}
    </div>
  );
}

export default MediaDetailsPage;
