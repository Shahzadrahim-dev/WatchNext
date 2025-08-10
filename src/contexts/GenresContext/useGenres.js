import { useContext } from "react";
import { GenresContext } from "@/contexts/GenresContext/GenresContext";

export function useGenres() {
  const context = useContext(GenresContext);

  if (context === undefined) {
    throw new Error(
      "Error accessing context outside provider",
    );
  }

  return context;
}
