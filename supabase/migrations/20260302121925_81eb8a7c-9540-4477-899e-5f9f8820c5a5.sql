-- Prevent duplicate certificate requests for same type on same course
ALTER TABLE public.certificate_requests 
ADD CONSTRAINT certificate_requests_unique_request 
UNIQUE (student_id, course_id, certificate_type);