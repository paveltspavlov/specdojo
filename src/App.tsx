import { HashRouter, Route, Routes } from 'react-router-dom';
import { Component, type ReactNode } from 'react';
import { Layout } from './components/Layout';
import { GameProvider } from './game/GameContext';
import { AchievementsPage } from './pages/AchievementsPage';
import { ChallengePage } from './pages/ChallengePage';
import { HomePage } from './pages/HomePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { PracticePage } from './pages/PracticePage';
import { ProfilePage } from './pages/ProfilePage';
import { TrackPage } from './pages/TrackPage';

class ErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }

  render() {
    if (this.state.message) {
      return (
        <main className="page">
          <h1>SpecDojo</h1>
          <p role="alert">{this.state.message}</p>
        </main>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="track/:trackId" element={<TrackPage />} />
              <Route path="challenge/:challengeId" element={<ChallengePage />} />
              <Route path="leaderboard" element={<LeaderboardPage />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="practice" element={<PracticePage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Routes>
        </HashRouter>
      </GameProvider>
    </ErrorBoundary>
  );
}
