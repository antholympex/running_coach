import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

const DISTANCES = [
  { id: "100m", name: "100m Sprint", category: "Sprint" },
  { id: "200m", name: "200m Sprint", category: "Sprint" },
  { id: "400m", name: "400m Sprint", category: "Sprint" },
  { id: "800m", name: "800m", category: "Middle Distance" },
  { id: "1500m", name: "1500m", category: "Middle Distance" },
  { id: "5km", name: "5K", category: "Distance" },
  { id: "10km", name: "10K", category: "Distance" },
  { id: "half_marathon", name: "Half Marathon", category: "Distance" },
  { id: "marathon", name: "Marathon", category: "Distance" },
];

export function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fitnessLevel: "",
    weeklyAvailability: 0,
    currentPace: "",
    preferredDistances: [] as string[],
    injuries: [] as string[],
    experience: "",
    age: undefined as number | undefined,
    weight: undefined as number | undefined,
    height: undefined as number | undefined,
  });

  const createProfile = useMutation(api.users.createUserProfile);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    try {
      await createProfile({
        fitnessLevel: formData.fitnessLevel as "beginner" | "intermediate" | "advanced",
        weeklyAvailability: formData.weeklyAvailability,
        currentPace: formData.currentPace || undefined,
        preferredDistances: formData.preferredDistances,
        injuries: formData.injuries.length > 0 ? formData.injuries : undefined,
        experience: formData.experience || undefined,
        age: formData.age,
        weight: formData.weight,
        height: formData.height,
      });
      toast.success("Profile created successfully!");
    } catch (error) {
      toast.error("Failed to create profile");
      console.error(error);
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.fitnessLevel && formData.weeklyAvailability > 0;
      case 2:
        return formData.preferredDistances.length > 0;
      case 3:
        return true; // Optional step
      case 4:
        return true; // Optional step
      default:
        return false;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Welcome to RunTech</h1>
            <span className="text-sm text-gray-500">Step {step} of 4</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Tell us about your fitness</h2>
            
            <div>
              <label className="block text-sm font-medium mb-3">What's your current fitness level?</label>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: "beginner", label: "Beginner", desc: "New to running or returning after a break" },
                  { id: "intermediate", label: "Intermediate", desc: "Regular runner with some race experience" },
                  { id: "advanced", label: "Advanced", desc: "Experienced runner with competitive goals" },
                ].map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setFormData({ ...formData, fitnessLevel: level.id })}
                    className={`p-4 text-left border rounded-lg transition-colors ${
                      formData.fitnessLevel === level.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="font-medium">{level.label}</div>
                    <div className="text-sm text-gray-600">{level.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                How many hours per week can you dedicate to training?
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={formData.weeklyAvailability || ""}
                onChange={(e) => setFormData({ ...formData, weeklyAvailability: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="e.g., 5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Current pace (optional)
              </label>
              <input
                type="text"
                value={formData.currentPace}
                onChange={(e) => setFormData({ ...formData, currentPace: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="e.g., 5:30/km or 8:50/mile"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">What distances interest you?</h2>
            <p className="text-gray-600">Select all distances you'd like to train for</p>
            
            <div className="space-y-4">
              {["Sprint", "Middle Distance", "Distance"].map((category) => (
                <div key={category}>
                  <h3 className="font-medium text-gray-900 mb-2">{category}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {DISTANCES.filter(d => d.category === category).map((distance) => (
                      <button
                        key={distance.id}
                        onClick={() => {
                          const newDistances = formData.preferredDistances.includes(distance.id)
                            ? formData.preferredDistances.filter(d => d !== distance.id)
                            : [...formData.preferredDistances, distance.id];
                          setFormData({ ...formData, preferredDistances: newDistances });
                        }}
                        className={`p-3 text-sm border rounded-lg transition-colors ${
                          formData.preferredDistances.includes(distance.id)
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {distance.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Health & Experience</h2>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                Any current injuries or concerns? (optional)
              </label>
              <textarea
                value={formData.injuries.join(", ")}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  injuries: e.target.value ? e.target.value.split(", ") : [] 
                })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="e.g., knee pain, previous ankle injury"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Running experience (optional)
              </label>
              <textarea
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Tell us about your running background, previous races, etc."
                rows={3}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Personal Details (Optional)</h2>
            <p className="text-gray-600">This helps us provide more accurate training recommendations</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Age</label>
                <input
                  type="number"
                  min="13"
                  max="100"
                  value={formData.age || ""}
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) || undefined })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="25"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Weight (kg)</label>
                <input
                  type="number"
                  min="30"
                  max="200"
                  value={formData.weight || ""}
                  onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) || undefined })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="70"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Height (cm)</label>
                <input
                  type="number"
                  min="120"
                  max="220"
                  value={formData.height || ""}
                  onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) || undefined })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="175"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Back
          </button>
          
          {step < 4 ? (
            <button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Complete Setup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
