export async function fetchTVShowsByGenre({
  genreId,
  page,
  filter,
  options,
}) {
  const res = await fetch(
    `https://api.themoviedb.org/3/discover/tv?with_genres=${genreId}&page=${page}&language=en-US${filter}`,
    options,
  );
  if (!res.ok) throw new Error("unable to fetch");

  return res.json();
}

export async function fetchTopTVShows({
  filter,
  page,
  options,
}) {
  const res = await fetch(
    `https://api.themoviedb.org/3/tv/${filter}?language=en-US&page=${page}`,
    options,
  );

  if (!res.ok) throw new Error("unable to fetch");

  return res.json();
}

export async function fetchTVShowDetails(id, options) {
  const res = await fetch(
    `  https://api.themoviedb.org/3/tv/${id}?language=en-US`,
    options,
  );

  if (!res.ok) throw new Error("unable to fetch");
  return res.json();
}
