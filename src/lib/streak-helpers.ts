import { supabase } from "@/integrations/supabase/client";

// Update streak when user completes an activity (quiz, lesson, etc.)
export const updateStreak = async (userId: string): Promise<{ streak: number; pointsAwarded: number }> => {
  // Get current profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("current_streak, longest_streak, last_activity_date, total_points")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError || !profile) {
    console.error("Error fetching profile for streak update:", profileError);
    return { streak: 0, pointsAwarded: 0 };
  }

  const today = new Date().toISOString().split("T")[0];
  const lastActivity = profile.last_activity_date;
  
  let newStreak = profile.current_streak || 0;
  let pointsAwarded = 0;

  if (lastActivity === today) {
    // Already logged activity today, no change
    return { streak: newStreak, pointsAwarded: 0 };
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (lastActivity === yesterdayStr) {
    // Consecutive day - increment streak
    newStreak += 1;
    pointsAwarded = 10 + (newStreak * 2); // Bonus points for longer streaks
  } else {
    // Streak broken - reset to 1
    newStreak = 1;
    pointsAwarded = 10;
  }

  const newLongestStreak = Math.max(profile.longest_streak || 0, newStreak);
  const newTotalPoints = (profile.total_points || 0) + pointsAwarded;

  // Update profile
  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      current_streak: newStreak,
      longest_streak: newLongestStreak,
      last_activity_date: today,
      total_points: newTotalPoints,
    })
    .eq("user_id", userId);

  if (updateError) {
    console.error("Error updating streak:", updateError);
  }

  // Check and award streak badges
  await checkAndAwardStreakBadges(userId, newStreak);

  return { streak: newStreak, pointsAwarded };
};

// Award points for completing activities
export const awardPoints = async (userId: string, points: number, reason: string): Promise<number> => {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("total_points")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !profile) {
    console.error("Error fetching profile for points:", error);
    return 0;
  }

  const newTotal = (profile.total_points || 0) + points;

  await supabase
    .from("profiles")
    .update({ total_points: newTotal })
    .eq("user_id", userId);

  return newTotal;
};

// Check and automatically award streak badges
export const checkAndAwardStreakBadges = async (userId: string, currentStreak: number): Promise<void> => {
  // Get streak badges
  const { data: streakBadges, error: badgesError } = await supabase
    .from("badges")
    .select("*")
    .eq("badge_type", "streak");

  if (badgesError || !streakBadges) {
    console.error("Error fetching streak badges:", badgesError);
    return;
  }

  // Get user's existing badges
  const { data: userBadges, error: userBadgesError } = await supabase
    .from("user_badges")
    .select("badge_id")
    .eq("user_id", userId);

  if (userBadgesError) {
    console.error("Error fetching user badges:", userBadgesError);
    return;
  }

  const earnedBadgeIds = (userBadges || []).map((ub) => ub.badge_id);

  // Check each streak badge
  for (const badge of streakBadges) {
    if (badge.required_value && currentStreak >= badge.required_value && !earnedBadgeIds.includes(badge.id)) {
      // Award the badge
      const { error: awardError } = await supabase
        .from("user_badges")
        .insert({
          user_id: userId,
          badge_id: badge.id,
        });

      if (awardError) {
        console.error("Error awarding badge:", awardError);
      } else {
        // Create notification for badge award
        await supabase.from("notifications").insert({
          user_id: userId,
          title: "🎉 New Badge Earned!",
          message: `You earned the "${badge.name}" badge! ${badge.description}`,
          type: "badge",
          related_id: badge.id,
        });
      }
    }
  }
};

// Check and award achievement badges (e.g., quiz champion)
export const checkAndAwardAchievementBadges = async (
  userId: string,
  achievementType: "perfect_quiz" | "completed_level" | "first_lesson"
): Promise<void> => {
  let badgeName: string;

  switch (achievementType) {
    case "perfect_quiz":
      badgeName = "Quiz Champion";
      break;
    case "completed_level":
      badgeName = "Fast Learner";
      break;
    case "first_lesson":
      badgeName = "First Steps";
      break;
    default:
      return;
  }

  // Get the badge
  const { data: badge, error: badgeError } = await supabase
    .from("badges")
    .select("*")
    .eq("name", badgeName)
    .maybeSingle();

  if (badgeError || !badge) {
    return;
  }

  // Check if already earned
  const { data: existing } = await supabase
    .from("user_badges")
    .select("id")
    .eq("user_id", userId)
    .eq("badge_id", badge.id)
    .maybeSingle();

  if (existing) {
    return; // Already earned
  }

  // Award badge
  await supabase.from("user_badges").insert({
    user_id: userId,
    badge_id: badge.id,
  });

  // Create notification
  await supabase.from("notifications").insert({
    user_id: userId,
    title: "🎉 New Badge Earned!",
    message: `You earned the "${badge.name}" badge! ${badge.description}`,
    type: "badge",
    related_id: badge.id,
  });
};

// Get daily quiz status (has user completed today?)
export const getDailyQuizStatus = async (userId: string): Promise<boolean> => {
  const today = new Date().toISOString().split("T")[0];
  
  const { data: profile } = await supabase
    .from("profiles")
    .select("last_activity_date")
    .eq("user_id", userId)
    .maybeSingle();

  return profile?.last_activity_date === today;
};
