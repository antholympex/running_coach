interface WorkoutCalendarProps {
  plan: any;
}

export function WorkoutCalendar({ plan }: WorkoutCalendarProps) {
  const currentWeek = Math.ceil((Date.now() - plan.generatedAt) / (7 * 24 * 60 * 60 * 1000));
  const weekData = plan.weeklySchedule.find((w: any) => w.week === currentWeek) || plan.weeklySchedule[0];

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">This Week's Training</h2>
        <span className="text-sm text-gray-500">Week {currentWeek} of {plan.duration}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {days.map((day, index) => {
          const dayNumber = index + 1;
          const workout = weekData?.workouts.find((w: any) => w.day === dayNumber);
          
          return (
            <div key={day} className="border rounded-lg p-4">
              <div className="text-sm font-medium text-gray-600 mb-2">{day}</div>
              
              {workout ? (
                <div className="space-y-2">
                  <div className="text-sm font-medium capitalize">
                    {workout.type.replace("_", " ")}
                  </div>
                  
                  {workout.duration && (
                    <div className="text-xs text-gray-500">
                      {workout.duration} min
                    </div>
                  )}
                  
                  {workout.distance && (
                    <div className="text-xs text-gray-500">
                      {workout.distance} km
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-600 line-clamp-2">
                    {workout.description}
                  </div>
                  
                  <button className="w-full text-xs bg-blue-50 text-blue-600 py-1 px-2 rounded hover:bg-blue-100 transition-colors">
                    Log Workout
                  </button>
                </div>
              ) : (
                <div className="text-sm text-gray-400">Rest Day</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
