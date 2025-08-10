export async function fetchDetails(
  item,
  options,
  mediaType,
) {
  try {
    const url = `https://api.themoviedb.org/3/${mediaType}/${item.id}?language=en-US`;

    const res = await fetch(url, options);
    if (!res.ok) throw new Error("unable to fetch details");
    return await res.json();
  } catch (e) {
    console.log(e.message);
    return null;
  }
}

export async function fetchSearchData(
  searchInput,
  pageNumber,
  mediaType,
  options,
) {
  const res = await fetch(
    `https://api.themoviedb.org/3/search/${mediaType}?query=${searchInput}&page=${pageNumber}`,
    options,
  );

  if (!res.ok) throw new Error("unable to fetch");

  return res.json();
}
