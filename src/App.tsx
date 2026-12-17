import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

import { AppProvider } from "./context/AppContext";
import { AuthProvider } from "./firebase/AuthContext";

import Index from "./pages/Index";
import MovieDetails from "./pages/MovieDetails";
import Watchlist from "./pages/Watchlist";
import Auth from "./pages/Auth";
import Diagnostic from "./pages/Diagnostic";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppProvider>
          <TooltipProvider>
            <Toaster />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/movie/:id" element={<MovieDetails />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/diagnostic" element={<Diagnostic />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <footer aria-label="Movie data credits" className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-800 bg-slate-950 px-4 py-4 text-xs text-slate-300">
                <a href="https://www.themoviedb.org/" aria-label="The Movie Database">
                  <img
                    src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg"
                    alt="TMDB"
                    width={44}
                    height={32}
                    loading="lazy"
                  />
                </a>
                <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
              </footer>
            </BrowserRouter>
          </TooltipProvider>
        </AppProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}