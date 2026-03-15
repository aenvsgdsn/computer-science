
-- Add certificate_file_url column
ALTER TABLE public.certificate_requests ADD COLUMN certificate_file_url text;

-- Create certificates storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('certificates', 'certificates', true);

-- Allow teachers to upload certificate files
CREATE POLICY "Teachers can upload certificates"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'certificates'
  AND EXISTS (
    SELECT 1 FROM public.courses WHERE teacher_id = auth.uid()
  )
);

-- Allow public read access to certificates
CREATE POLICY "Public can read certificates"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'certificates');
