
-- Create certificate_requests table
CREATE TABLE public.certificate_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  teacher_id uuid NOT NULL,
  course_id uuid NOT NULL REFERENCES public.courses(id),
  certificate_type text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  requested_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz
);

-- Enable RLS
ALTER TABLE public.certificate_requests ENABLE ROW LEVEL SECURITY;

-- Students can insert their own requests
CREATE POLICY "Students can request certificates"
  ON public.certificate_requests FOR INSERT
  WITH CHECK (auth.uid() = student_id);

-- Students can view their own requests
CREATE POLICY "Students can view their requests"
  ON public.certificate_requests FOR SELECT
  USING (auth.uid() = student_id);

-- Teachers can view requests for their courses
CREATE POLICY "Teachers can view certificate requests"
  ON public.certificate_requests FOR SELECT
  USING (auth.uid() = teacher_id);

-- Teachers can update (approve/reject) requests
CREATE POLICY "Teachers can respond to certificate requests"
  ON public.certificate_requests FOR UPDATE
  USING (auth.uid() = teacher_id);
