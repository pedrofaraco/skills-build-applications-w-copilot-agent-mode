import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyMessage="No rankings available."
      loadData={async () => {
        const response = await getJson<LeaderboardResponse>('/api/leaderboard');
        return response.leaderboard.length > 0 ? response.leaderboard : null;
      }}
      children={(entries: unknown) => {
        const list = entries as LeaderboardEntry[];
        return (
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Team</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {list.map((entry) => (
                <tr key={entry.rank}>
                  <td>{entry.rank}</td>
                  <td>{entry.teamName}</td>
                  <td>{entry.totalPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }}
    />
  );
}
