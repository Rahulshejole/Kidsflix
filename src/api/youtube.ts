const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

export const getTrailer = async (movieTitle: string) => {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${movieTitle} official trailer&type=video&key=${API_KEY}`
  );
  const data = await res.json();
  return data.items?.[0];
};