-- Create storage bucket for assignment submissions
INSERT INTO storage.buckets (id, name, public) 
VALUES ('assignments', 'assignments', false);

-- Create RLS policies for assignments bucket
CREATE POLICY "Students can upload their assignments"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'assignments' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Students can view their own assignments"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'assignments' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Teachers can view all assignments"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'assignments' 
  AND public.has_role(auth.uid(), 'teacher')
);

CREATE POLICY "Students can delete their own assignments"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'assignments' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);