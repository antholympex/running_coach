import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

const DISTANCES = [
  { id: "100m", name: "100m Sprint" },
  { id: "200m", name: "200m Sprint" },
  { id: "400m", name: "400m Sprint" },
  { id: "800m", name: "800m" },
  { id: "1500m", name: "1500m" },
  { id: "5km", name: "5K" },
  { id: "10km", name: "10K" },
  { id: "half_marathon", name: "Half Marathon" },
  { id: "marathon", name: "Marathon" },
];

export function TrainingPlanGenerator() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    targetDistance: "",
    targetTime: "",
    raceDate: "",
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePlan = useMutation(api.trainingPlans.generateTrainingPlan);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.targetDistance) {
      toast.error("Please select a target distance");
      return;
    }

    setIsGenerating(true);
    try {
      await generatePlan({
        targetDistance: formData.targetDistance,
        targetTime: formData.targetTime || undefined,
        raceDate: formData.raceDate ? new Date(formData.raceDate).getTime() : undefined,
      });
      
      toast.success("Training plan generated successfully!");
      setIsOpen(false);
      setFormData({ targetDistance: "", targetTime: "", raceDate: "" });
    } catch (error: any) {
      toast.error(error.message || "Failed to generate training plan");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
      >
        Create Training Plan
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Create Training Plan</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Target Distance *</label>
            <select
              value={formData.targetDistance}
              onChange={(e) => setFormData({ ...formData, targetDistance: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              required
            >
              <option value="">Select distance</option>
              {DISTANCES.map((distance) => (
                <option key={distance.id} value={distance.id}>
                  {distance.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Target Time (optional)</label>
            <input
              type="text"
              value={formData.targetTime}
              onChange={(e) => setFormData({ ...formData, targetTime: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              placeholder="e.g., sub 20:00, 3:30:00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Race Date (optional)</label>
            <input
              type="date"
              value={formData.raceDate}
              onChange={(e) => setFormData({ ...formData, raceDate: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 px-4 py-3 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isGenerating ? "Generating..." : "Generate Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
