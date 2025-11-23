import { ReactNode } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface SubscriptionGateProps {
  children: ReactNode;
  requiredTier?: "basic" | "pro";
}

export function SubscriptionGate({ children, requiredTier }: SubscriptionGateProps) {
  const currentUser = useQuery(api.users.getCurrentUser);
  
  if (!currentUser) return null;

  const userTier = currentUser.subscription?.tier || "free";
  
  // Check if user has required tier
  const hasAccess = () => {
    if (!requiredTier) return true;
    
    const tierLevels = { free: 0, basic: 1, pro: 2 };
    return tierLevels[userTier] >= tierLevels[requiredTier];
  };

  if (!hasAccess()) {
    return <UpgradePrompt requiredTier={requiredTier!} currentTier={userTier} />;
  }

  return <>{children}</>;
}

function UpgradePrompt({ requiredTier, currentTier }: { requiredTier: string; currentTier: string }) {
  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="bg-white rounded-2xl shadow-sm border p-8">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-white text-2xl">🚀</span>
        </div>
        
        <h2 className="text-2xl font-bold mb-4">Upgrade to {requiredTier === "basic" ? "Basic" : "Pro"}</h2>
        <p className="text-gray-600 mb-8">
          {requiredTier === "basic" 
            ? "Get access to personalized training plans and science-backed workouts."
            : "Unlock AI coaching, form analysis, and advanced race planning features."
          }
        </p>

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl mb-8">
          <h3 className="font-semibold mb-4">
            {requiredTier === "basic" ? "Basic Plan Features" : "Pro Plan Features"}
          </h3>
          <ul className="space-y-2 text-sm text-left max-w-md mx-auto">
            {requiredTier === "basic" ? (
              <>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Personalized training plans for all distances
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Science-backed workouts with references
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Progress tracking and workout calendar
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Training for 100m to Marathon distances
                </li>
              </>
            ) : (
              <>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Everything in Basic plan
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Race goal analysis and feasibility scoring
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  AI-powered running form analysis
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Personal AI coach for Q&A and tips
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Real-time plan adjustments
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="space-y-4">
          <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all">
            Upgrade to {requiredTier === "basic" ? "Basic" : "Pro"} - 
            {requiredTier === "basic" ? " €4.99/month" : " €7.99/month"}
          </button>
          
          {requiredTier === "basic" && (
            <p className="text-sm text-gray-500">
              Start with a 1-month free trial
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
