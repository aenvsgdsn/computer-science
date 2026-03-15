-- Allow students to delete their rejected certificate requests (for re-requesting)
CREATE POLICY "Students can delete their rejected requests"
ON public.certificate_requests
FOR DELETE
TO authenticated
USING (auth.uid() = student_id AND status = 'rejected');