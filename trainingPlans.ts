import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

const DISTANCE_CONFIGS = {
  "100m": { type: "sprint", weeks: 8, focusAreas: ["speed", "power", "technique"] },
  "200m": { type: "sprint", weeks: 10, focusAreas: ["speed", "speed_endurance", "technique"] },
  "400m": { type: "sprint", weeks: 12, focusAreas: ["speed", "speed_endurance", "lactate_tolerance"] },
  "800m": { type: "middle", weeks: 12, focusAreas: ["speed", "vo2max", "lactate_threshold"] },
  "1500m": { type: "middle", weeks: 14, focusAreas: ["vo2max", "lactate_threshold", "kick"] },
  "5km": { type: "distance", weeks: 12, focusAreas: ["vo2max", "lactate_threshold", "aerobic_base"] },
  "10km": { type: "distance", weeks: 14, focusAreas: ["lactate_threshold", "aerobic_base", "tempo"] },
  "half_marathon": { type: "distance", weeks: 16, focusAreas: ["aerobic_base", "lactate_threshold", "endurance"] },
  "marathon": { type: "distance", weeks: 18, focusAreas: ["aerobic_base", "endurance", "fat_oxidation"] },
};

export const generateTrainingPlan = mutation({
  args: {
    targetDistance: v.string(),
    targetTime: v.optional(v.string()),
    raceDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get user profile
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Complete your profile first");

    // Get subscription to check tier
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const tier = subscription?.tier || "free";
    
    // Free tier can only access basic distances
    if (tier === "free" && !["5km", "10km"].includes(args.targetDistance)) {
      throw new Error("Upgrade to access all distances");
    }

    const config = DISTANCE_CONFIGS[args.targetDistance as keyof typeof DISTANCE_CONFIGS];
    if (!config) throw new Error("Invalid distance");

    // Deactivate existing plans
    const existingPlans = await ctx.db
      .query("trainingPlans")
      .withIndex("by_user_active", (q) => q.eq("userId", userId).eq("isActive", true))
      .collect();

    for (const plan of existingPlans) {
      await ctx.db.patch(plan._id, { isActive: false });
    }

    // Generate weekly schedule based on fitness level and availability
    const weeklySchedule = generateWeeklySchedule(
      config,
      profile.fitnessLevel,
      profile.weeklyAvailability,
      args.targetDistance
    );

    return await ctx.db.insert("trainingPlans", {
      userId,
      name: `${args.targetDistance} Training Plan`,
      targetDistance: args.targetDistance,
      targetTime: args.targetTime,
      raceDate: args.raceDate,
      duration: config.weeks,
      difficulty: profile.fitnessLevel,
      isActive: true,
      generatedAt: Date.now(),
      weeklySchedule,
    });
  },
});

export const getActiveTrainingPlan = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("trainingPlans")
      .withIndex("by_user_active", (q) => q.eq("userId", userId).eq("isActive", true))
      .unique();
  },
});

export const getTrainingPlans = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("trainingPlans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

function generateWeeklySchedule(
  config: any,
  fitnessLevel: string,
  weeklyHours: number,
  distance: string
) {
  const weeks = config.weeks;
  const schedule = [];

  // Base sessions per week based on fitness level and available time
  const sessionsPerWeek = Math.min(
    fitnessLevel === "beginner" ? 3 : fitnessLevel === "intermediate" ? 4 : 5,
    Math.floor(weeklyHours / 1.5) // Assume 1.5 hours per session average
  );

  for (let week = 1; week <= weeks; week++) {
    const workouts = [];
    const isEarlyPhase = week <= weeks * 0.3;
    const isPeakPhase = week > weeks * 0.7 && week <= weeks * 0.9;
    const isTaperPhase = week > weeks * 0.9;

    // Generate workouts based on distance type and phase
    if (config.type === "sprint") {
      workouts.push(...generateSprintWorkouts(week, weeks, sessionsPerWeek, distance));
    } else if (config.type === "middle") {
      workouts.push(...generateMiddleDistanceWorkouts(week, weeks, sessionsPerWeek, distance));
    } else {
      workouts.push(...generateDistanceWorkouts(week, weeks, sessionsPerWeek, distance, isEarlyPhase, isPeakPhase, isTaperPhase));
    }

    schedule.push({ week, workouts });
  }

  return schedule;
}

function generateSprintWorkouts(week: number, totalWeeks: number, sessions: number, distance: string) {
  const workouts = [];
  
  // Sprint training focuses on speed, power, and technique
  workouts.push({
    day: 2, // Tuesday
    type: "speed_work",
    duration: 90,
    description: `${distance} specific speed work - 6x60m @ 95% with full recovery`,
    scienceReference: "Sprint training adaptations require high-intensity, low-volume work",
  });

  workouts.push({
    day: 4, // Thursday  
    type: "technique",
    duration: 60,
    description: "Running drills and technique work - A-skips, B-skips, high knees",
    scienceReference: "Neuromuscular coordination improves with regular drill work",
  });

  workouts.push({
    day: 6, // Saturday
    type: "race_pace",
    duration: 75,
    description: `Race simulation - 3x${distance} @ target pace with 5min recovery`,
    scienceReference: "Race-specific training improves neuromuscular recruitment patterns",
  });

  return workouts.slice(0, sessions);
}

function generateMiddleDistanceWorkouts(week: number, totalWeeks: number, sessions: number, distance: string) {
  const workouts = [];
  
  workouts.push({
    day: 2,
    type: "intervals",
    duration: 75,
    description: "VO2max intervals - 5x800m @ 3k pace with 2min recovery",
    scienceReference: "VO2max intervals improve oxygen uptake and cardiac output",
  });

  workouts.push({
    day: 4,
    type: "tempo",
    duration: 45,
    description: "Lactate threshold run - 20min @ comfortably hard pace",
    scienceReference: "Threshold training improves lactate clearance capacity",
  });

  workouts.push({
    day: 6,
    type: "long_run",
    duration: 60,
    description: "Aerobic base run - 45min @ conversational pace",
    scienceReference: "Aerobic base training improves mitochondrial density",
  });

  return workouts.slice(0, sessions);
}

function generateDistanceWorkouts(
  week: number, 
  totalWeeks: number, 
  sessions: number, 
  distance: string,
  isEarly: boolean,
  isPeak: boolean,
  isTaper: boolean
) {
  const workouts = [];

  if (isTaper) {
    // Taper phase - reduce volume, maintain intensity
    workouts.push({
      day: 2,
      type: "easy_run",
      duration: 30,
      description: "Easy recovery run - maintain fitness",
      scienceReference: "Taper maintains fitness while allowing recovery",
    });
    
    workouts.push({
      day: 5,
      type: "shakeout",
      duration: 20,
      description: "Pre-race shakeout - 4x100m strides",
      scienceReference: "Short strides activate neuromuscular system",
    });
  } else if (isPeak) {
    // Peak phase - race-specific work
    workouts.push({
      day: 2,
      type: "intervals",
      duration: 90,
      description: "Race pace intervals - 4x1600m @ target pace",
      scienceReference: "Race pace training improves metabolic efficiency",
    });
    
    workouts.push({
      day: 4,
      type: "tempo",
      duration: 60,
      description: "Tempo run - 30min @ threshold pace",
      scienceReference: "Threshold training improves lactate buffering",
    });
    
    workouts.push({
      day: 6,
      type: "long_run",
      duration: distance === "marathon" ? 150 : 90,
      description: `Long run - ${distance === "marathon" ? "32km" : "18km"} @ easy pace`,
      scienceReference: "Long runs improve fat oxidation and glycogen storage",
    });
  } else {
    // Base building phase
    workouts.push({
      day: 2,
      type: "easy_run",
      duration: 45,
      description: "Base building run - conversational pace",
      scienceReference: "Aerobic base training improves capillary density",
    });
    
    workouts.push({
      day: 4,
      type: "fartlek",
      duration: 60,
      description: "Fartlek training - 8x2min @ comfortably hard",
      scienceReference: "Fartlek improves VO2max and running economy",
    });
    
    workouts.push({
      day: 6,
      type: "long_run",
      duration: distance === "marathon" ? 120 : 75,
      description: `Progressive long run - ${distance === "marathon" ? "25km" : "15km"}`,
      scienceReference: "Progressive runs teach pacing and metabolic flexibility",
    });
  }

  return workouts.slice(0, sessions);
}
