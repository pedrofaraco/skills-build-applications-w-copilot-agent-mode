import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  const activities = await Activity.find().lean();
  return activities.map((activity) => ({
    ...activity,
    user: activity.user.toString(),
    team: activity.team.toString(),
  }));
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Activity request body must be an object'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as Record<string, unknown>;

  // Validate required fields
  if (!userId || !teamId || !type || minutes === undefined) {
    throw Object.assign(new Error('Activity requires userId, teamId, type, and minutes'), { status: 400 });
  }

  // Validate minutes is a positive number
  if (Number(minutes) <= 0) {
    throw Object.assign(new Error('Activity minutes must be greater than 0'), { status: 400 });
  }

  // Validate type is in enum
  const validTypes = ['run', 'walk', 'cycle', 'swim', 'strength'];
  if (!validTypes.includes(String(type))) {
    throw Object.assign(new Error(`Activity type must be one of: ${validTypes.join(', ')}`), { status: 400 });
  }

  // Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(String(userId)) || !mongoose.Types.ObjectId.isValid(String(teamId))) {
    throw Object.assign(new Error('userId and teamId must be valid ObjectIds'), { status: 400 });
  }

  // Check user exists
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  // Check team exists
  const team = await Team.findById(teamId);
  if (!team) {
    throw Object.assign(new Error('Team not found'), { status: 404 });
  }

  // Compute points: 1 point per minute as base
  const points = Number(minutes);

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes: Number(minutes),
    points,
    occurredAt: new Date(),
  });

  const doc = activity.toObject();
  return { ...doc, user: doc.user.toString(), team: doc.team.toString() };
}

export async function listTeams() {
  const teams = await Team.find().lean();
  return teams.map((team) => ({
    ...team,
    members: team.members.map((id) => id.toString()),
  }));
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Team request body must be an object'), { status: 400 });
  }

  const { name, mascot, members } = input as Record<string, unknown>;

  // Validate required fields
  if (!name) {
    throw Object.assign(new Error('Team requires name'), { status: 400 });
  }

  if (!mascot) {
    throw Object.assign(new Error('Team requires mascot'), { status: 400 });
  }

  // Create team with members
  const team = await Team.create({
    name,
    mascot,
    members: Array.isArray(members) ? members : [],
  });

  const doc = team.toObject();
  return {
    ...doc,
    members: doc.members.map((id) => id.toString()),
  };
}

export async function getLeaderboard() {
  const result = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
    {
      $lookup: {
        from: 'teams',
        localField: '_id',
        foreignField: '_id',
        as: 'teamData',
      },
    },
    {
      $unwind: '$teamData',
    },
    {
      $project: {
        teamName: '$teamData.name',
        totalPoints: 1,
        _id: 0,
      },
    },
    {
      $sort: { totalPoints: -1 },
    },
  ]);

  // Add rank after sorting
  return result.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  // Find user by email
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  // Get user's recent activities to identify patterns
  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean();

  // Extract the most recent activity type or use the user's fitness goal
  const activityType = recentActivities[0]?.type;
  const fitnessGoal = user.fitnessGoal;

  // Try to match a workout by fitness goal first, then by activity type
  let workout = await Workout.findOne({ focus: fitnessGoal }).lean();

  let reason = '';
  if (workout) {
    if (activityType && activityType === fitnessGoal) {
      reason = `Matches your recent ${activityType} activity and ${fitnessGoal} goal`;
    } else {
      reason = `Aligns with your ${fitnessGoal} fitness goal`;
    }
  } else if (activityType) {
    // Fallback: try to match by recent activity type
    workout = await Workout.findOne({ focus: activityType }).lean();
    if (workout) {
      reason = `Matches your recent ${activityType} activity`;
    }
  }

  // If still no match, just get any workout
  if (!workout) {
    workout = await Workout.findOne().lean();
    reason = 'Available workout suggestion';
  }

  return workout ? [{ ...workout, reason }] : [];
}

export { User };
