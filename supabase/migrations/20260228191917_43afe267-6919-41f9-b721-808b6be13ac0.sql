CREATE POLICY "Students can delete their own enrollment"
  ON public.course_enrollments
  FOR DELETE
  USING (auth.uid() = student_id);