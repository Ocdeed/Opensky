import { useFlightStore } from '../../store/useFlightStore';

export function InfoPanel() {
  const selectedIcao24 = useFlightStore((s) => s.selectedIcao24);
  const currentStates = useFlightStore((s) => s.currentStates);
  const selectAircraft = useFlightStore((s) => s.selectAircraft);

  if (!selectedIcao24) return null;

  const ac = currentStates.get(selectedIcao24);
  if (!ac) return null;

  const altFeet =
    ac.baroAltitude != null ? Math.round(ac.baroAltitude * 3.281) : 'N/A';
  const speedKnots =
    ac.velocity != null ? Math.round(ac.velocity * 1.944) : 'N/A';
  const heading =
    ac.trueTrack != null ? `${Math.round(ac.trueTrack)}\u00B0` : 'N/A';
  const vRate =
    ac.verticalRate != null
      ? `${ac.verticalRate > 0 ? '+' : ''}${Math.round(ac.verticalRate * 196.85)} ft/min`
      : 'N/A';

  return (
    <div className="info-panel">
      <button className="close-btn" onClick={() => selectAircraft(null)}>
        \u2715
      </button>
      <h3>{ac.callsign || ac.icao24.toUpperCase()}</h3>
      <table>
        <tbody>
          <tr>
            <td>ICAO24</td>
            <td>{ac.icao24.toUpperCase()}</td>
          </tr>
          <tr>
            <td>Country</td>
            <td>{ac.originCountry}</td>
          </tr>
          <tr>
            <td>Altitude</td>
            <td>{typeof altFeet === 'number' ? `${altFeet.toLocaleString()} ft` : altFeet}</td>
          </tr>
          <tr>
            <td>Speed</td>
            <td>{typeof speedKnots === 'number' ? `${speedKnots} kts` : speedKnots}</td>
          </tr>
          <tr>
            <td>Heading</td>
            <td>{heading}</td>
          </tr>
          <tr>
            <td>Vert. Rate</td>
            <td>{vRate}</td>
          </tr>
          <tr>
            <td>On Ground</td>
            <td>{ac.onGround ? 'Yes' : 'No'}</td>
          </tr>
          <tr>
            <td>Squawk</td>
            <td>{ac.squawk || 'N/A'}</td>
          </tr>
          <tr>
            <td>Position</td>
            <td>
              {ac.latitude != null && ac.longitude != null
                ? `${ac.latitude.toFixed(2)}, ${ac.longitude.toFixed(2)}`
                : 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
