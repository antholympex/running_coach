import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles and fitness data
  userProfiles: defineTable({
    userId: v.id("users"),
    fitnessLevel: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("advanced")),
    weeklyAvailability: v.number(), // hours per week
    currentPace: v.optional(v.string()), // e.g., "5:30/km"
    preferredDistances: v.array(v.string()),
    injuries: v.optional(v.array(v.string())),
    experience: v.optional(v.string()),
    age: v.optional(v.number()),
    weight: v.optional(v.number()),
    height: v.optional(v.number()),
    onboardingCompleted: v.boolean(),
  }).index("by_user", ["userId"]),

  // Subscription management
  subscriptions: defineTable({
    userId: v.id("users"),
    tier: v.union(v.literal("free"), v.literal("basic"), v.literal("pro")),
    status: v.union(v.literal("active"), v.literal("canceled"), v.literal("past_due"), v.literal("trialing")),
    stripeCustomerId: v.optional(v.string()),
    stripeSubscriptionId: v.optional(v.string()),
    currentPeriodEnd: v.optional(v.number()),
    trialEnd: v.optional(v.number()),
    cancelAtPeriodEnd: v.optional(v.boolean()),
  }).index("by_user", ["userId"])
    .index("by_stripe_customer", ["stripeCustomerId"])
    .index("by_stripe_subscription", ["stripeSubscriptionId"]),

  // Training plans
  trainingPlans: defineTable({
    userId: v.id("users"),
    name: v.string(),
    targetDistance: v.string(), // "100m", "5km", "marathon", etc.
    targetTime: v.optional(v.string()), // "sub 20:00" for 5k
    raceDate: v.optional(v.number()),
    duration: v.number(), // weeks
    difficulty: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("advanced")),
    isActive: v.boolean(),
    generatedAt: v.number(),
    weeklySchedule: v.array(v.object({
      week: v.number(),
      workouts: v.array(v.object({
        day: v.number(), // 1-7
        type: v.string(), // "easy_run", "intervals", "tempo", "long_run", "rest"
        duration: v.optional(v.number()), // minutes
        distance: v.optional(v.number()), // km
        intensity: v.optional(v.string()),
        description: v.string(),
        scienceReference: v.optional(v.string()),
      })),
    })),
  }).index("by_user", ["userId"])
    .index("by_user_active", ["userId", "isActive"]),

  // Individual workout logs
  workoutLogs: defineTable({
    userId: v.id("users"),
    planId: v.optional(v.id("trainingPlans")),
    date: v.number(),
    type: v.string(),
    plannedDuration: v.optional(v.number()),
    actualDuration: v.optional(v.number()),
    plannedDistance: v.optional(v.number()),
    actualDistance: v.optional(v.number()),
    pace: v.optional(v.string()),
    heartRate: v.optional(v.number()),
    rpe: v.optional(v.number()), // Rate of Perceived Exertion 1-10
    notes: v.optional(v.string()),
    completed: v.boolean(),
    weather: v.optional(v.string()),
    fatigue: v.optional(v.number()), // 1-10 scale
  }).index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"])
    .index("by_plan", ["planId"]),

  // Goals and race targets
  goals: defineTable({
    userId: v.id("users"),
    distance: v.string(),
    targetTime: v.string(),
    raceDate: v.optional(v.number()),
    raceName: v.optional(v.string()),
    currentPB: v.optional(v.string()),
    feasibilityScore: v.optional(v.number()), // 0-100
    feasibilityAnalysis: v.optional(v.string()),
    isActive: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_user_active", ["userId", "isActive"]),

  // Video analysis (Pro tier)
  videoAnalyses: defineTable({
    userId: v.id("users"),
    videoId: v.id("_storage"),
    analysisStatus: v.union(v.literal("processing"), v.literal("completed"), v.literal("failed")),
    strideAnalysis: v.optional(v.object({
      strideLength: v.number(),
      strideRate: v.number(),
      overstriding: v.boolean(),
      recommendations: v.array(v.string()),
    })),
    footStrikeAnalysis: v.optional(v.object({
      pattern: v.union(v.literal("heel"), v.literal("midfoot"), v.literal("forefoot")),
      efficiency: v.number(), // 0-100
      recommendations: v.array(v.string()),
    })),
    postureAnalysis: v.optional(v.object({
      headPosition: v.string(),
      armSwing: v.string(),
      torsoLean: v.number(),
      recommendations: v.array(v.string()),
    })),
    overallScore: v.optional(v.number()), // 0-100
    uploadedAt: v.number(),
    analyzedAt: v.optional(v.number()),
  }).index("by_user", ["userId"])
    .index("by_status", ["analysisStatus"]),

  // AI Coach conversations (Pro tier)
  coachChats: defineTable({
    userId: v.id("users"),
    sessionId: v.string(),
    messages: v.array(v.object({
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
      timestamp: v.number(),
    })),
    topic: v.optional(v.string()), // "training", "nutrition", "injury", "technique"
    lastMessageAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_session", ["sessionId"]),

  // Scientific references for workouts
  scienceReferences: defineTable({
    title: v.string(),
    authors: v.array(v.string()),
    journal: v.string(),
    year: v.number(),
    doi: v.optional(v.string()),
    summary: v.string(),
    workoutTypes: v.array(v.string()), // which workout types this supports
    evidenceLevel: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
  }).index("by_workout_type", ["workoutTypes"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
