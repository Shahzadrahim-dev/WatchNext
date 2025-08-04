import { useRecents } from "../contexts/useRecentContext";
import MediaCard from "../components/presentational/MediaCard";
import CardGridContainer from "../components/presentational/CardGridContainer";
import { useMediaStatus } from "../hooks/useMediaStatus";

function RecentsPage() {
  const { recents } = useRecents();
  const { setMediaStatus } = useMediaStatus();

  return (
    <>
      <CardGridContainer margin={true}>
        {recents.map((recent) => {
          return (
            <MediaCard
              media={recent}
              setMediaStatus={setMediaStatus}
            />
          );
        })}
      </CardGridContainer>
    </>
  );
}

export default RecentsPage;
