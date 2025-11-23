import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SubscriptionGate } from "./SubscriptionGate";
import { TrainingPlanGenerator } from "./TrainingPlanGenerator";
import { WorkoutCalendar } from "./WorkoutCalendar";
import { ProgressDashboard } from "./ProgressDashboard";

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const currentUser = useQuery(api.users.getCurrentUser);
  const activePlan = useQuery(api.trainingPlans.getActiveTrainingPlan);

  if (!currentUser) return null;

  const userTier = currentUser.subscription?.tier || "free";

  const tabs = [
    { id: "overview", name: "Overview", icon: "📊" },
    { id: "training", name: "Training", icon: "🏃‍♂️" },
    { id: "progress", name: "Progress", icon: "📈" },
    { id: "coach", name: "AI Coach", icon: "🤖", requiresPro: true },
    { id: "analysis", name: "Form Analysis", icon: "🎥", requiresPro: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {currentUser.name || "Runner"}!
            </h1>
            <p className="text-gray-600">
              {userTier === "free" ? "Free Plan" : userTier === "basic" ? "Basic Plan" : "Pro Plan"}
              {userTier === "free" && " - Upgrade to unlock all features"}
            </p>
          </div>
          
          {userTier === "free" && (
            <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all">
              Upgrade Now
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              disabled={tab.requiresPro && userTier !== "pro"}
              className={`flex items-center gap-2 px-6 py-4 font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : tab.requiresPro && userTier !== "pro"
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.name}
              {tab.requiresPro && userTier !== "pro" && (
                <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">PRO</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === "overview" && <OverviewTab activePlan={activePlan} userTier={userTier} />}
        {activeTab === "training" && <TrainingTab activePlan={activePlan} />}
        {activeTab === "progress" && <ProgressTab />}
        {activeTab === "coach" && (
          <SubscriptionGate requiredTier="pro">
            <AICoachTab />
          </SubscriptionGate>
        )}
        {activeTab === "analysis" && (
          <SubscriptionGate requiredTier="pro">
            <FormAnalysisTab />
          </SubscriptionGate>
        )}
      </div>
    </div>
  );
}

function OverviewTab({ activePlan, userTier }: { activePlan: any; userTier: string }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Current Plan */}
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border p-6">
        <h2 className="text-xl font-semibold mb-4">Current Training Plan</h2>
        {activePlan ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{activePlan.name}</h3>
              <span className="text-sm text-gray-500">
                Week {Math.ceil((Date.now() - activePlan.generatedAt) / (7 * 24 * 60 * 60 * 1000))} of {activePlan.duration}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-blue-600 font-medium">Target Distance</div>
                <div className="text-lg font-semibold">{activePlan.targetDistance}</div>
              </div>
              
              {activePlan.targetTime && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-sm text-purple-600 font-medium">Target Time</div>
                  <div className="text-lg font-semibold">{activePlan.targetTime}</div>
                </div>
              )}
            </div>

            {/* This week's workouts */}
            <div>
              <h4 className="font-medium mb-2">This Week's Workouts</h4>
              <div className="space-y-2">
                {activePlan.weeklySchedule[0]?.workouts.slice(0, 3).map((workout: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{workout.type.replace("_", " ")}</div>
                      <div className="text-sm text-gray-600">{workout.description}</div>
                    </div>
                    <div className="text-sm text-gray-500">
                      Day {workout.day}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🏃‍♂️</span>
            </div>
            <h3 className="font-medium mb-2">No Active Training Plan</h3>
            <p className="text-gray-600 mb-4">Create your first personalized training plan to get started</p>
            <TrainingPlanGenerator />
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="font-semibold mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Workouts This Week</span>
              <span className="font-semibold">3/4</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Total Distance</span>
              <span className="font-semibold">25.2 km</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Average Pace</span>
              <span className="font-semibold">5:24/km</span>
            </div>
          </div>
        </div>

        {userTier === "free" && (
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border p-6">
            <h3 className="font-semibold mb-2">Upgrade to Basic</h3>
            <p className="text-sm text-gray-600 mb-4">
              Unlock personalized training plans for all distances with science-backed workouts.
            </p>
            <button className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
              Start Free Trial
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function TrainingTab({ activePlan }: { activePlan: any }) {
  return (
    <div className="space-y-6">
      {!activePlan ? (
        <div className="bg-white rounded-2xl shadow-sm border p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Create Your Training Plan</h2>
          <p className="text-gray-600 mb-6">
            Get a personalized, science-backed training plan tailored to your goals and fitness level.
          </p>
          <TrainingPlanGenerator />
        </div>
      ) : (
        <>
          <WorkoutCalendar plan={activePlan} />
          <ProgressDashboard />
        </>
      )}
    </div>
  );
}

function ProgressTab() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold mb-6">Progress Tracking</h2>
      <ProgressDashboard />
    </div>
  );
}

function AICoachTab() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold mb-6">AI Coach</h2>
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🤖</span>
        </div>
        <h3 className="font-medium mb-2">AI Coach Coming Soon</h3>
        <p className="text-gray-600">
          Chat with your personal AI coach for training advice, technique tips, and plan adjustments.
        </p>
      </div>
    </div>
  );
}

function FormAnalysisTab() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold mb-6">Running Form Analysis</h2>
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🎥</span>
        </div>
        <h3 className="font-medium mb-2">Form Analysis Coming Soon</h3>
        <p className="text-gray-600">
          Upload videos of your running to get AI-powered analysis of your stride, foot strike, and posture.
        </p>
      </div>
    </div>
  );
}
