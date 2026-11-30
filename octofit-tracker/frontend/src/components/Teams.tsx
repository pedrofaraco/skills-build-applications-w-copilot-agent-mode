import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyMessage="No teams yet."
      loadData={async () => {
        const response = await getJson<TeamsResponse>('/api/teams');
        return response.teams.length > 0 ? response.teams : null;
      }}
      children={(teams: unknown) => {
        const list = teams as Team[];
        return (
          <ul className="list-unstyled">
            {list.map((team, index) => (
              <li key={index} className="mb-3">
                <strong>{team.name}</strong>
                {team.members && team.members.length > 0 && (
                  <ul className="list-unstyled ms-3 mt-1">
                    {team.members.map((member, memberIndex) => (
                      <li key={memberIndex}>{member}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        );
      }}
    />
  );
}
