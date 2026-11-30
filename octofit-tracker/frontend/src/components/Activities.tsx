import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      emptyMessage="No activities yet."
      loadData={async () => {
        const response = await getJson<ActivitiesResponse>('/api/activities');
        return response.activities.length > 0 ? response.activities : null;
      }}
      children={(activities: unknown) => {
        const list = activities as Activity[];
        return (
          <ul className="list-unstyled">
            {list.map((activity, index) => (
              <li key={index} className="mb-2">
                <strong>{activity.type}</strong> - {activity.minutes} minutes ({activity.points} points)
              </li>
            ))}
          </ul>
        );
      }}
    />
  );
}
