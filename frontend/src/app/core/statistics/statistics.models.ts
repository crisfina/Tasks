export interface UserStatistics {
  id: number;
  user_id: number;
  total_earned_points: number;
  total_spent_points: number;
  total_completed_tasks: number;
  total_minutes_worked: number;
  minutes_deviation: number;
  total_failed_tasks: number;
  current_streak: number;
  best_streak: number;
  updated_at: string;
}