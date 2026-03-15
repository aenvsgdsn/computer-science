-- Allow students to create notifications for their course teachers
CREATE POLICY "Students can notify their course teachers"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM course_enrollments ce
    JOIN courses c ON ce.course_id = c.id
    WHERE ce.student_id = auth.uid()
    AND c.teacher_id = notifications.user_id
  )
);