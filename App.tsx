import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./components/Dashboard";
import { OnboardingFlow } from "./components/OnboardingFlow";
import { SubscriptionGate } from "./components/SubscriptionGate";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">RT</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">RunTech</h2>
        </div>
        <Authenticated>
          <SignOutButton />
        </Authenticated>
      </header>
      
      <main className="flex-1">
        <Content />
      </main>
      
      <Toaster />
    </div>
  );
}

function Content() {
  const currentUser = useQuery(api.users.getCurrentUser);

  if (currentUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Unauthenticated>
        <LandingPage />
      </Unauthenticated>
      
      <Authenticated>
        {!currentUser?.profile?.onboardingCompleted ? (
          <OnboardingFlow />
        ) : (
          <SubscriptionGate>
            <Dashboard />
          </SubscriptionGate>
        )}
      </Authenticated>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="text-center max-w-4xl mx-auto">
      <div className="mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Science-Backed Running Training
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Personalized training plans for every distance from 100m to Marathon.
          Built on proven sports science with AI-powered coaching.
        </p>
        
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <span className="text-blue-600 text-xl">📊</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Personalized Plans</h3>
            <p className="text-gray-600">Training plans adapted to your fitness level, goals, and schedule</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <span className="text-purple-600 text-xl">🔬</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Science-Backed</h3>
            <p className="text-gray-600">Every workout backed by peer-reviewed research and proven methods</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <span className="text-green-600 text-xl">🤖</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">AI Coaching</h3>
            <p className="text-gray-600">Personal AI coach for form analysis and adaptive training</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-2xl mb-8">
          <h2 className="text-2xl font-bold mb-6">Choose Your Plan</h2>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="bg-white p-6 rounded-xl border-2 border-gray-200">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold">Basic</h3>
                <div className="text-3xl font-bold text-blue-600">€4.99<span className="text-sm text-gray-500">/month</span></div>
                <p className="text-sm text-gray-500">1 month free trial</p>
              </div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Personalized training plans
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Science-backed workouts
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Progress tracking
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  All distances (100m-Marathon)
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-xl border-2 border-purple-500 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold">POPULAR</span>
              </div>
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold">Pro</h3>
                <div className="text-3xl font-bold text-purple-600">€7.99<span className="text-sm text-gray-500">/month</span></div>
              </div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Everything in Basic
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Race goal analysis
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  AI form analysis
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Personal AI coach
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Adaptive plan adjustments
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <SignInForm />
    </div>
  );
}
