export async function fetchTopAnime({
  page,
  signal,
  filter,
}) {
  const res = await fetch(
    `https://api.jikan.moe/v4/top/anime?${filter}page=${page}`,
    { signal },
  );
  if (!res.ok) throw new Error("Unable to fetch");
  return res.json();
}

export async function fetchAnimeByGenre({
  genreId,
  page,
  signal,
  filter,
}) {
  const res = await fetch(
    `https://api.jikan.moe/v4/anime?genres=${genreId}&${filter}&page=${page}`,
    { signal },
  );
  if (!res.ok) throw new Error("Unable to fetch");
  return res.json();
}
