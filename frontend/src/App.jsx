import { useState } from "react";

export default function App() {
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");

  const [watchlist, setWatchlist] = useState([]);

  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      role: "user",
      text: input,
    };

    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message: input,
        }),
      });

      const data = await response.json();

      const botMessage = {
        role: "bot",
        text: data.reply,
        movieData: data.movieData,
        type: data.type,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);

      setInput("");
    }
  };

  const addToWatchlist = (movie) => {
    if (!watchlist.some((m) => m.title === movie.title)) {
      setWatchlist((prev) => [...prev, movie]);
    }
  };

  return (
    <div className="h-screen bg-black text-white flex overflow-hidden">
      {/* LEFT */}

      <div className="flex-1 flex flex-col border-r border-white/10 bg-linear-to-b from-zinc-950 to-black">
        {/* HEADER */}

        <div className="p-6 border-b border-white/10 backdrop-blur-xl bg-white/5">
          <h1 className="text-3xl font-bold tracking-tight">CineBot</h1>

          <p className="text-zinc-400 mt-2">
            AI Movie Recommendation Assistant
          </p>
        </div>

        {/* CHAT */}

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-2xl rounded-3xl px-5 py-4 shadow-xl ${
                  msg.role === "user"
                    ? "bg-blue-600"
                    : "bg-zinc-900 border border-white/10"
                }`}
              >
                <p className="text-[15px] leading-relaxed">{msg.text}</p>

                {/* DETAIL */}

                {msg.type === "detail" && msg.movieData?.movie && (
                  <div className="mt-5 bg-black/40 border border-white/10 rounded-2xl p-4 flex gap-4">
                    {msg.movieData.movie.poster && (
                      <img
                        src={msg.movieData.movie.poster}
                        className="w-28 rounded-xl object-cover"
                      />
                    )}

                    <div>
                      <h2 className="text-xl font-semibold">
                        {msg.movieData.movie.title}
                      </h2>

                      <p className="text-yellow-400 mt-1">
                        ⭐ {msg.movieData.movie.rating}/10
                      </p>

                      <p className="text-zinc-400 text-sm mt-3 line-clamp-4">
                        {msg.movieData.movie.synopsis}
                      </p>

                      <button
                        onClick={() => addToWatchlist(msg.movieData.movie)}
                        className="mt-4 bg-green-500 hover:bg-green-400 transition px-4 py-2 rounded-xl text-sm font-medium"
                      >
                        + Save Watchlist
                      </button>
                    </div>
                  </div>
                )}

                {/* RECOMMENDATION */}

                {msg.type === "recommendation" &&
                  msg.movieData?.recommendations && (
                    <div className="mt-5 space-y-4">
                      {msg.movieData.recommendations.map((movie, i) => (
                        <div
                          key={i}
                          className="bg-black/40 border border-white/10 rounded-2xl p-4 flex gap-4"
                        >
                          {movie.poster && (
                            <img
                              src={movie.poster}
                              className="w-24 rounded-xl object-cover"
                            />
                          )}

                          <div className="flex flex-col justify-between">
                            <div>
                              <h2 className="text-lg font-semibold">
                                {movie.title}
                              </h2>

                              <p className="text-yellow-400 mt-1">
                                ⭐ {movie.rating}/10
                              </p>
                            </div>

                            <button
                              onClick={() => addToWatchlist(movie)}
                              className="mt-4 bg-green-500 hover:bg-green-400 transition px-4 py-2 rounded-xl text-sm font-medium"
                            >
                              + Save Watchlist
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-zinc-500 text-sm animate-pulse">
              CineBot lagi nyari film...
            </div>
          )}
        </div>

        {/* INPUT */}

        <div className="p-6 border-t border-white/10 bg-black/40 backdrop-blur-xl">
          <div className="flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Cari film seperti Interstellar..."
              className="flex-1 bg-zinc-900 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 transition"
            />

            <button
              onClick={handleSend}
              className="bg-blue-600 hover:bg-blue-500 transition px-7 rounded-2xl font-medium"
            >
              Kirim
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT */}

      <div className="w-95 bg-zinc-950 p-6 overflow-y-auto">
        <h2 className="text-2xl font-bold">Watchlist</h2>

        <p className="text-zinc-500 mt-2 text-sm">
          Film favorit yang ingin kamu tonton.
        </p>

        <div className="mt-6 space-y-4">
          {watchlist.map((movie, index) => (
            <div
              key={index}
              className="bg-zinc-900 border border-white/10 rounded-2xl p-4 flex gap-4"
            >
              {movie.poster && (
                <img src={movie.poster} className="w-16 rounded-lg" />
              )}

              <div>
                <h3 className="font-semibold">{movie.title}</h3>

                <p className="text-yellow-400 text-sm mt-1">
                  ⭐ {movie.rating}/10
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
