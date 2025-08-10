export async function fetchTrendingsMedia(page, options) {
  const res = await fetch(
    `https://api.themoviedb.org/3/trending/all/day?language=en-US&page=${page}`,
    options,
  );

  if (!res.ok)
    throw new Error("There was an error fetching");

  return res.json();
}

export async function fetchDetails(item, options) {
  try {
    const url =
      item.media_type === "movie"
        ? `https://api.themoviedb.org/3/movie/${item.id}?language=en-US`
        : `https://api.themoviedb.org/3/tv/${item.id}?language=en-US`;

    const res = await fetch(url, options);
    if (!res.ok) throw new Error("unable to fetch details");
    return await res.json();
  } catch (e) {
    console.log(e.message);
    return null;
  }
}
