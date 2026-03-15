-- =============================================
-- FIX 1: Restrict teacher profile access to only students in their courses
-- =============================================
DROP POLICY IF EXISTS "Teachers can view student profiles" ON public.profiles;

CREATE POLICY "Teachers can view enrolled student profiles" ON public.profiles
  FOR SELECT USING (
    public.has_role(auth.uid(), 'teacher') AND
    EXISTS (
      SELECT 1 FROM public.course_enrollments ce
      JOIN public.courses c ON ce.course_id = c.id
      WHERE c.teacher_id = auth.uid()
      AND ce.student_id = profiles.user_id
    )
  );

-- =============================================
-- FIX 2: Create a secure function to get entry test questions WITHOUT answers
-- =============================================
CREATE OR REPLACE FUNCTION public.get_entry_test_questions(p_course_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'question', q->>'question',
        'options', q->'options'
      )
    ),
    '[]'::jsonb
  )
  FROM courses,
  jsonb_array_elements(entry_test_questions) q
  WHERE id = p_course_id;
$$;

-- =============================================
-- FIX 3: Create a secure function to grade entry test SERVER-SIDE
-- =============================================
CREATE OR REPLACE FUNCTION public.submit_entry_test_answers(
  p_enrollment_id UUID,
  p_answers INTEGER[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course_id UUID;
  v_student_id UUID;
  v_questions JSONB;
  v_thresholds JSONB;
  v_score INTEGER;
  v_correct INTEGER := 0;
  v_total INTEGER;
  v_level level_type;
  v_question JSONB;
  v_idx INTEGER := 0;
BEGIN
  -- Get enrollment details and verify ownership
  SELECT ce.course_id, ce.student_id
  INTO v_course_id, v_student_id
  FROM course_enrollments ce
  WHERE ce.id = p_enrollment_id
  AND ce.student_id = auth.uid()
  AND ce.entry_test_completed = false;

  IF v_course_id IS NULL THEN
    RAISE EXCEPTION 'Invalid enrollment or test already completed';
  END IF;

  -- Get course questions and thresholds
  SELECT entry_test_questions, passing_thresholds
  INTO v_questions, v_thresholds
  FROM courses
  WHERE id = v_course_id;

  IF v_questions IS NULL OR jsonb_array_length(v_questions) = 0 THEN
    RAISE EXCEPTION 'No entry test questions available';
  END IF;

  v_total := jsonb_array_length(v_questions);

  -- Validate answer count
  IF array_length(p_answers, 1) != v_total THEN
    RAISE EXCEPTION 'Answer count does not match question count';
  END IF;

  -- Calculate score
  FOR v_question IN SELECT * FROM jsonb_array_elements(v_questions)
  LOOP
    IF p_answers[v_idx + 1] = (v_question->>'correctAnswer')::INTEGER THEN
      v_correct := v_correct + 1;
    END IF;
    v_idx := v_idx + 1;
  END LOOP;

  v_score := ROUND((v_correct::NUMERIC / v_total::NUMERIC) * 100);

  -- Determine level based on thresholds
  IF v_score >= COALESCE((v_thresholds->>'advanced')::INTEGER, 85) THEN
    v_level := 'advanced';
  ELSIF v_score >= COALESCE((v_thresholds->>'intermediate')::INTEGER, 60) THEN
    v_level := 'intermediate';
  ELSE
    v_level := 'beginner';
  END IF;

  -- Update enrollment
  UPDATE course_enrollments
  SET entry_test_completed = true,
      entry_test_score = v_score,
      assigned_level = v_level
  WHERE id = p_enrollment_id;

  RETURN jsonb_build_object(
    'score', v_score,
    'level', v_level,
    'correct', v_correct,
    'total', v_total
  );
END;
$$;

-- =============================================
-- FIX 4: Restrict notifications to only allow users to create for themselves
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can create notifications" ON public.notifications;
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;

CREATE POLICY "Users can create their own notifications" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow teachers to notify students in their courses
CREATE POLICY "Teachers can notify their students" ON public.notifications
  FOR INSERT WITH CHECK (
    public.has_role(auth.uid(), 'teacher') AND
    EXISTS (
      SELECT 1 FROM public.course_enrollments ce
      JOIN public.courses c ON ce.course_id = c.id
      WHERE c.teacher_id = auth.uid()
      AND ce.student_id = notifications.user_id
    )
  );