import ProtectedRoute from "./ProtectedRoute";
import { useSearch } from "@/features/search";

function SearchReadyRoute({ children }) {
  const { searchInput, hasFetchStarted } = useSearch();

  return (
    <ProtectedRoute
      check={() =>
        searchInput.trim().length < 3 && !hasFetchStarted
          ? false
          : true
      }
    >
      <>{children}</>
    </ProtectedRoute>
  );
}

export default SearchReadyRoute;
