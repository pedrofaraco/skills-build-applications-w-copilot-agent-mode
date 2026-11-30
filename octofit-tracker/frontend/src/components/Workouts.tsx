import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; focus: string; minutes: number; difficulty: string; reason?: string };
type WorkoutsResponse = { suggestions: Workout[] };

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyMessage="No workout suggestions available."
      loadData={async () => {
        // Default to Mona's email for suggestions
        const response = await getJson<WorkoutsResponse>('/api/workouts/suggestions/mona@example.com');
        return response.suggestions.length > 0 ? response.suggestions : null;
      }}
      children={(workouts: unknown) => {
        const list = workouts as Workout[];
        return (
          <ul className="list-unstyled">
            {list.map((workout, index) => (
              <li key={index} className="mb-3 p-3 bg-light rounded">
                <div className="mb-2">
                  <strong>{workout.title}</strong>
                  <span className="ms-2 badge bg-secondary">{workout.focus}</span>
                </div>
                <div className="small text-muted mb-2">
                  {workout.minutes} minutes · {workout.difficulty} difficulty
                </div>
                {workout.reason && <p className="mb-0 text-muted fst-italic">{workout.reason}</p>}
              </li>
            ))}
          </ul>
        );
      }}
    />
  );
}
