import { useRecents } from "@/features/recent";
import MediaCard from "@/components/ui/organisms/MediaCard";
import CardGridContainer from "@/components/ui/layouts/CardGridContainer";
import { useMediaStatus } from "@/hooks/media/useMediaStatus";

function RecentsPage() {
  const { recents } = useRecents();
  const { setMediaStatus } = useMediaStatus();

  return (
    <>
      <CardGridContainer margin={true}>
        {recents.map((recent) => {
          return (
            <MediaCard
              key={recent.id || recent.mal_id}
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
