import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

export type AppRole = "student" | "teacher";
export type LevelType = "beginner" | "intermediate" | "advanced";

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  bio?: string;
  age?: number;
  gender?: string;
  educational_background?: string;
  current_field?: string;
  learning_preferences?: string[];
  time_commitment?: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date?: string;
  total_points: number;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  teacher_id: string;
  title: string;
  description?: string;
  course_code?: string;
  image_url?: string;
  entry_test_questions?: EntryTestQuestion[];
  passing_thresholds?: { intermediate: number; advanced: number };
  beginner_materials?: Material[];
  intermediate_materials?: Material[];
  advanced_materials?: Material[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EntryTestQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
}

export interface Material {
  title: string;
  url?: string;
  type: "video" | "document" | "link" | "flashcard";
  content?: string;
}

export interface CourseEnrollment {
  id: string;
  course_id: string;
  student_id: string;
  assigned_level?: LevelType;
  entry_test_score?: number;
  entry_test_completed: boolean;
  progress_percentage: number;
  enrolled_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description?: string;
  icon: string;
  badge_type: "streak" | "completion" | "achievement" | "teacher_award";
  required_value?: number;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  awarded_by?: string;
  awarded_at: string;
  badge?: Badge;
}

// Auth helpers
export const signUp = async (
  email: string,
  password: string,
  fullName: string,
  role: AppRole
) => {
  const redirectUrl = `${window.location.origin}/`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl,
      data: {
        full_name: fullName,
        role: role,
      },
    },
  });

  if (error) throw error;

  if (data.user) {
    // Create profile
    const { error: profileError } = await supabase.from("profiles").insert({
      user_id: data.user.id,
      full_name: fullName,
      email: email,
    });

    if (profileError) console.error("Profile creation error:", profileError);

    // Create user role
    const { error: roleError } = await supabase.from("user_roles").insert({
      user_id: data.user.id,
      role: role,
    });

    if (roleError) console.error("Role creation error:", roleError);
  }

  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getUserRole = async (userId: string): Promise<AppRole | null> => {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching user role:", error);
    return null;
  }

  return data?.role as AppRole | null;
};

export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching profile:", error);
    return null;
  }

  return data as Profile | null;
};

// Course helpers - uses secure RPC that hides entry_test_questions and passing_thresholds
export const getCourses = async (): Promise<Course[]> => {
  const { data, error } = await supabase.rpc('get_public_courses');

  if (error) {
    console.error("Error fetching courses:", error);
    return [];
  }

  // Sort by created_at descending (newest first)
  const sortedData = (data || []).sort((a: any, b: any) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return sortedData as unknown as Course[];
};

export const getTeacherCourses = async (teacherId: string): Promise<Course[]> => {
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching teacher courses:", error);
    return [];
  }

  return (data || []) as unknown as Course[];
};

export const getStudentEnrollments = async (studentId: string): Promise<CourseEnrollment[]> => {
  const { data, error } = await supabase
    .from("course_enrollments")
    .select("*")
    .eq("student_id", studentId);

  if (error) {
    console.error("Error fetching enrollments:", error);
    return [];
  }

  return (data || []) as unknown as CourseEnrollment[];
};

export const enrollInCourse = async (courseId: string, studentId: string) => {
  const { data, error } = await supabase
    .from("course_enrollments")
    .insert({
      course_id: courseId,
      student_id: studentId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const submitEntryTest = async (
  enrollmentId: string,
  score: number,
  thresholds: { intermediate: number; advanced: number }
): Promise<LevelType> => {
  let level: LevelType = "beginner";
  
  if (score >= thresholds.advanced) {
    level = "advanced";
  } else if (score >= thresholds.intermediate) {
    level = "intermediate";
  }

  const { error } = await supabase
    .from("course_enrollments")
    .update({
      entry_test_score: score,
      entry_test_completed: true,
      assigned_level: level,
    })
    .eq("id", enrollmentId);

  if (error) throw error;
  return level;
};

// Badge helpers
export const getUserBadges = async (userId: string): Promise<UserBadge[]> => {
  const { data, error } = await supabase
    .from("user_badges")
    .select(`
      *,
      badge:badges(*)
    `)
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching user badges:", error);
    return [];
  }

  return (data || []) as unknown as UserBadge[];
};

export const getAllBadges = async (): Promise<Badge[]> => {
  const { data, error } = await supabase.from("badges").select("*");

  if (error) {
    console.error("Error fetching badges:", error);
    return [];
  }

  return (data || []) as unknown as Badge[];
};
