-- Fix infinite recursion: Create a security definer function to check student enrollment
CREATE OR REPLACE FUNCTION public.is_enrolled_in_course(_user_id uuid, _course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.course_enrollments
    WHERE student_id = _user_id
    AND course_id = _course_id
  )
$$;

-- Drop the problematic policy
DROP POLICY IF EXISTS "Enrolled students can view course basics" ON public.courses;

-- Recreate using the security definer function
CREATE POLICY "Enrolled students can view course basics"
ON public.courses
FOR SELECT
USING (
  public.is_enrolled_in_course(auth.uid(), id)
);