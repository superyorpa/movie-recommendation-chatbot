import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const TMDB_API_KEY = process.env.TMDB_API_KEY;

async function getMovieDetail(movieName) {
  try {
    const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(movieName)}&language=id-ID`;

    const response = await fetch(url);

    const data = await response.json();

    if (!data.results || !data.results.length) {
      return null;
    }

    const movie = data.results[0];

    return {
      title: movie.title,

      rating: movie.vote_average.toFixed(1),

      synopsis: movie.overview,

      release_date: movie.release_date,

      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null,
    };
  } catch (error) {
    console.error("DETAIL ERROR:", error);

    return null;
  }
}

async function getSimilarMovies(movieName) {
  try {
    const searchUrl = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(movieName)}`;

    const searchResponse = await fetch(searchUrl);

    const searchData = await searchResponse.json();

    if (!searchData.results || !searchData.results.length) {
      return [];
    }

    const movieId = searchData.results[0].id;

    const recommendationUrl = `https://api.themoviedb.org/3/movie/${movieId}/recommendations?api_key=${TMDB_API_KEY}`;

    const recommendationResponse = await fetch(recommendationUrl);

    const recommendationData = await recommendationResponse.json();

    return recommendationData.results.slice(0, 5).map((movie) => ({
      title: movie.title,

      rating: movie.vote_average.toFixed(1),

      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null,
    }));
  } catch (error) {
    console.error("RECOMMENDATION ERROR:", error);

    return [];
  }
}

async function generateGeminiReply(prompt, fallback) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",

      contents: prompt,

      config: {
        temperature: 0.8,

        topP: 0.95,

        topK: 40,

        systemInstruction: `
Kamu adalah CineBot,
AI Movie Assistant yang:
- santai
- friendly
- suka film
- jawab singkat
- bahasa Indonesia gaul
                        `,
      },
    });

    return response.text;
  } catch (error) {
    console.error("GEMINI ERROR:", error);

    return fallback;
  }
}

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  try {
    const lower = message.toLowerCase();

    if (lower.includes("mirip") || lower.includes("seperti")) {
      let movieName = lower;

      movieName = movieName
        .replace("cari film seperti", "")
        .replace("film seperti", "")
        .replace("film mirip", "")
        .replace("mirip", "")
        .replace("seperti", "")
        .replace("rekomendasi film", "")
        .trim();

      const recommendations = await getSimilarMovies(movieName);

      const reply = await generateGeminiReply(
        `
User suka film ${movieName}.
Berikan reply santai maksimal 1 kalimat.
                    `,

        `Kalau suka ${movieName}, film-film ini cocok buat lu 🔥`,
      );

      return res.json({
        reply,

        movieData: {
          recommendations,
        },

        type: "recommendation",
      });
    }

    const movie = await getMovieDetail(message);

    const reply = await generateGeminiReply(
      `
User mencari film ${message}.
Berikan reply santai maksimal 1 kalimat.
                `,

      `Nih detail film ${message} 🎬`,
    );

    return res.json({
      reply,

      movieData: {
        movie,
      },

      type: "detail",
    });
  } catch (error) {
    console.error("SERVER ERROR:", error);

    return res.status(500).json({
      reply: "Server lagi error 😭",

      movieData: null,

      type: "error",
    });
  }
});

app.listen(5000, () => {
  console.log("Backend berjalan di port 5000");
});
