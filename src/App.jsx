import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";
import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";
import { GenresContextProvider } from "@/contexts/GenresContext";
import { RecentProvider } from "@/features/recent";
import { SearchProvider } from "@/features/search";

import SpinnerFullPage from "@/components/ui/layouts/SpinnerFullPage";
import AnimesPage from "@/pages/AnimesPage";
import MoviesPage from "@/pages/MoviesPage";
import TrendingsPage from "@/pages/TrendingsPage";
import TVShowsPage from "@/pages/TVShowsPage";
import SearchResultPage from "@/pages/SearchResultPage";
import SearchReadyRoute from "@/components/routes/SearchReadyRoute";
import FavoritesPage from "@/pages/FavoritesPage";
import WatchListedPage from "@/pages/WatchListedPage";
import WatchedPage from "@/pages/WatchedPage";
import RecentsPage from "@/pages/RecentsPage";
import MediaDetailsPage from "@/pages/MediaDetailsPage";

const MainLayout = lazy(
  () => import("@/components/ui/layouts/MainLayout"),
);
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const SignUpPage = lazy(() => import("@/pages/SignUpPage"));
const SettingsPage = lazy(
  () => import("@/pages/SettingsPage"),
);
const ProfilePage = lazy(
  () => import("@/pages/ProfilePage"),
);
const PageNotFound = lazy(
  () => import("@/pages/PageNotFound"),
);

function App() {
  return (
    <>
      <BrowserRouter>
        <Suspense fallback={<SpinnerFullPage />}>
          <Routes>
            <Route
              path="/"
              element={
                <RecentProvider>
                  <GenresContextProvider>
                    <SearchProvider>
                      <MainLayout />
                    </SearchProvider>
                  </GenresContextProvider>
                </RecentProvider>
              }
            >
              <Route
                index
                element={<Navigate to="movies" replace />}
              />

              <Route
                path="movies"
                element={<MoviesPage />}
              />

              <Route
                path="tvshows"
                element={<TVShowsPage />}
              />
              <Route
                path="favorites"
                element={<FavoritesPage />}
              />
              <Route
                path="watched"
                element={<WatchedPage />}
              />
              <Route
                path="watchlisted"
                element={<WatchListedPage />}
              />
              <Route
                path="anime"
                element={<AnimesPage />}
              />
              <Route
                path="trending"
                element={<TrendingsPage />}
              />
              <Route
                path="search"
                element={
                  <SearchReadyRoute>
                    <SearchResultPage />
                  </SearchReadyRoute>
                }
              />

              <Route
                path="recent"
                element={<RecentsPage />}
              />
              <Route
                path="media/:id"
                element={<MediaDetailsPage />}
              />
            </Route>

            <Route path="*" element={<PageNotFound />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignUpPage />} />
            <Route
              path="settings"
              element={<SettingsPage />}
            />
            <Route
              path="profile"
              element={<ProfilePage />}
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
