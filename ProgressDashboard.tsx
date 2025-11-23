export function ProgressDashboard() {
  // Example data - in real app this would come from workout logs
  const weeklyData = [
    { week: 'Week 1', distance: 15, workouts: 3 },
    { week: 'Week 2', distance: 18, workouts: 4 },
    { week: 'Week 3', distance: 22, workouts: 4 },
    { week: 'Week 4', distance: 25, workouts: 4 },
  ];

  return (
    <div className="space-y-6">
      {/* Weekly Progress Chart */}
      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">Weekly Progress</h3>
        
        <div className="space-y-4">
          {weeklyData.map((week, index) => (
            <div key={week.week} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium w-16">{week.week}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2 w-32">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(week.distance / 30) * 100}%` }}
                  />
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{week.distance} km</div>
                <div className="text-xs text-gray-500">{week.workouts} workouts</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Workouts</h3>
        
        <div className="space-y-3">
          {[
            { date: '2024-01-15', type: 'Long Run', distance: '12 km', pace: '5:20/km', rpe: 7 },
            { date: '2024-01-13', type: 'Intervals', distance: '8 km', pace: '4:45/km', rpe: 9 },
            { date: '2024-01-11', type: 'Easy Run', distance: '6 km', pace: '5:45/km', rpe: 5 },
          ].map((workout, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium">{workout.type}</div>
                <div className="text-sm text-gray-600">{workout.date}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{workout.distance}</div>
                <div className="text-xs text-gray-500">
                  {workout.pace} • RPE {workout.rpe}/10
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="text-sm text-gray-600">Average Pace</div>
          <div className="text-2xl font-bold text-blue-600">5:24/km</div>
          <div className="text-xs text-green-600">↗ 12s faster</div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="text-sm text-gray-600">Weekly Distance</div>
          <div className="text-2xl font-bold text-purple-600">25.2 km</div>
          <div className="text-xs text-green-600">↗ +3.2 km</div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="text-sm text-gray-600">Consistency</div>
          <div className="text-2xl font-bold text-green-600">85%</div>
          <div className="text-xs text-gray-500">17/20 workouts</div>
        </div>
      </div>
    </div>
  );
}
