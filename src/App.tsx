import { Scene } from './components/Scene';
import { InfoPanel } from './components/ui/InfoPanel';
import { StatsOverlay } from './components/ui/StatsOverlay';
import { useAircraftPoller } from './hooks/useAircraftPoller';

export default function App() {
  useAircraftPoller();

  return (
    <div className="app-container">
      <Scene />
      <InfoPanel />
      <StatsOverlay />
      <div className="title-bar">
        <h1>OpenSky Flight Tracker</h1>
        <p>Real-time global aircraft tracking</p>
      </div>
    </div>
  );
}
