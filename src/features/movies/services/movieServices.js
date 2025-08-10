export async function fetchMoviesByGenre({
  genreId,
  page,
  filter,
  options,
}) {
  const res = await fetch(
    `https://api.themoviedb.org/3/discover/movie?with_genres=${genreId}&page=${page}&language=en-US${filter}`,
    options,
  );
  if (!res.ok) throw new Error("unable to fetch");

  return res.json();
}

export async function fetchTopMovies({
  filter,
  page,
  options,
}) {
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${filter}?language=en-US&page=${page}`,
    options,
  );

  if (!res.ok) throw new Error("unable to fetch");

  return res.json();
}

export async function fetchMovieDetails(id, options) {
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${id}?language=en-US`,
    options,
  );

  if (!res.ok) throw new Error("unable to fetch");
  return res.json();
}
