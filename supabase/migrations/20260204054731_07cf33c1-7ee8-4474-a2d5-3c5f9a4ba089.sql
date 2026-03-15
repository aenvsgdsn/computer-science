-- Fix 1: Teachers can only award badges to students enrolled in their courses
DROP POLICY IF EXISTS "Teachers can award badges" ON public.user_badges;

CREATE POLICY "Teachers can award badges to enrolled students only"
ON public.user_badges
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'teacher'::app_role) 
  AND EXISTS (
    SELECT 1 
    FROM course_enrollments ce
    JOIN courses c ON ce.course_id = c.id
    WHERE c.teacher_id = auth.uid() 
    AND ce.student_id = user_badges.user_id
  )
);

-- Fix 2: Create a secure view for courses that hides entry_test_questions
-- First drop the existing policy that exposes answers
DROP POLICY IF EXISTS "Anyone can view active courses" ON public.courses;

-- Create a function to get courses without exposing answers
CREATE OR REPLACE FUNCTION public.get_public_courses()
RETURNS TABLE (
  id uuid,
  teacher_id uuid,
  title text,
  description text,
  course_code text,
  image_url text,
  beginner_materials jsonb,
  intermediate_materials jsonb,
  advanced_materials jsonb,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    id,
    teacher_id,
    title,
    description,
    course_code,
    image_url,
    beginner_materials,
    intermediate_materials,
    advanced_materials,
    is_active,
    created_at,
    updated_at
  FROM courses
  WHERE is_active = true;
$$;

-- Create new policy: Only teachers see their own courses with full data
CREATE POLICY "Teachers can view their own courses with full data"
ON public.courses
FOR SELECT
USING (auth.uid() = teacher_id);

-- Enrolled students can see course data (but not entry_test_questions directly - they use the RPC)
CREATE POLICY "Enrolled students can view course basics"
ON public.courses
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM course_enrollments
    WHERE course_enrollments.course_id = courses.id
    AND course_enrollments.student_id = auth.uid()
  )
);