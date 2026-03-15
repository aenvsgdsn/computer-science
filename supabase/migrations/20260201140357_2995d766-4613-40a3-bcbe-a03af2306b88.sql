-- Security Fix: Create a function that shuffles entry test questions and strips answers
-- This ensures students cannot predict question order or access answers

-- Update the get_entry_test_questions function to shuffle questions
CREATE OR REPLACE FUNCTION public.get_entry_test_questions(p_course_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_questions jsonb;
  v_shuffled jsonb := '[]'::jsonb;
  v_question jsonb;
BEGIN
  -- Get questions without correct answers
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'question', q->>'question',
        'options', q->'options'
      )
    ),
    '[]'::jsonb
  )
  INTO v_questions
  FROM courses,
  jsonb_array_elements(entry_test_questions) q
  WHERE id = p_course_id;
  
  -- Shuffle the questions using random ordering
  SELECT COALESCE(
    jsonb_agg(elem ORDER BY random()),
    '[]'::jsonb
  )
  INTO v_shuffled
  FROM jsonb_array_elements(v_questions) elem;
  
  RETURN v_shuffled;
END;
$function$;

-- Create a function to calculate and update student progress
CREATE OR REPLACE FUNCTION public.calculate_student_progress(p_enrollment_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_course_id uuid;
  v_student_id uuid;
  v_student_level level_type;
  v_total_items integer := 0;
  v_completed_items integer := 0;
  v_progress integer := 0;
  v_quiz_count integer;
  v_quiz_completed integer;
  v_assignment_count integer;
  v_assignment_completed integer;
BEGIN
  -- Get enrollment details
  SELECT course_id, student_id, assigned_level
  INTO v_course_id, v_student_id, v_student_level
  FROM course_enrollments
  WHERE id = p_enrollment_id;
  
  IF v_course_id IS NULL OR v_student_level IS NULL THEN
    RETURN 0;
  END IF;
  
  -- Count quizzes for student's level
  SELECT COUNT(*) INTO v_quiz_count
  FROM quizzes
  WHERE course_id = v_course_id AND level = v_student_level;
  
  -- Count completed quizzes
  SELECT COUNT(DISTINCT qa.quiz_id) INTO v_quiz_completed
  FROM quiz_attempts qa
  JOIN quizzes q ON qa.quiz_id = q.id
  WHERE qa.student_id = v_student_id
    AND q.course_id = v_course_id
    AND q.level = v_student_level;
  
  -- Count assignments for student's level
  SELECT COUNT(*) INTO v_assignment_count
  FROM assignments
  WHERE course_id = v_course_id AND level = v_student_level;
  
  -- Count completed (graded) assignments
  SELECT COUNT(DISTINCT asub.assignment_id) INTO v_assignment_completed
  FROM assignment_submissions asub
  JOIN assignments a ON asub.assignment_id = a.id
  WHERE asub.student_id = v_student_id
    AND a.course_id = v_course_id
    AND a.level = v_student_level
    AND asub.grade IS NOT NULL;
  
  -- Calculate total and completed
  v_total_items := v_quiz_count + v_assignment_count;
  v_completed_items := v_quiz_completed + v_assignment_completed;
  
  -- Calculate progress percentage
  IF v_total_items > 0 THEN
    v_progress := ROUND((v_completed_items::numeric / v_total_items::numeric) * 100);
  ELSE
    v_progress := 0;
  END IF;
  
  -- Update enrollment progress
  UPDATE course_enrollments
  SET progress_percentage = v_progress
  WHERE id = p_enrollment_id;
  
  RETURN v_progress;
END;
$function$;

-- Create trigger function to auto-update progress on quiz attempts
CREATE OR REPLACE FUNCTION public.update_progress_on_quiz_attempt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_course_id uuid;
  v_enrollment_id uuid;
BEGIN
  -- Get course_id from quiz
  SELECT course_id INTO v_course_id
  FROM quizzes WHERE id = NEW.quiz_id;
  
  -- Get enrollment_id
  SELECT id INTO v_enrollment_id
  FROM course_enrollments
  WHERE course_id = v_course_id AND student_id = NEW.student_id;
  
  IF v_enrollment_id IS NOT NULL THEN
    PERFORM calculate_student_progress(v_enrollment_id);
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create trigger function to auto-update progress on assignment grading
CREATE OR REPLACE FUNCTION public.update_progress_on_assignment_grade()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_course_id uuid;
  v_enrollment_id uuid;
BEGIN
  -- Only trigger on grade update
  IF NEW.grade IS NOT NULL AND (OLD.grade IS NULL OR OLD.grade != NEW.grade) THEN
    -- Get course_id from assignment
    SELECT course_id INTO v_course_id
    FROM assignments WHERE id = NEW.assignment_id;
    
    -- Get enrollment_id
    SELECT id INTO v_enrollment_id
    FROM course_enrollments
    WHERE course_id = v_course_id AND student_id = NEW.student_id;
    
    IF v_enrollment_id IS NOT NULL THEN
      PERFORM calculate_student_progress(v_enrollment_id);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create triggers
DROP TRIGGER IF EXISTS trigger_update_progress_on_quiz ON quiz_attempts;
CREATE TRIGGER trigger_update_progress_on_quiz
AFTER INSERT ON quiz_attempts
FOR EACH ROW
EXECUTE FUNCTION update_progress_on_quiz_attempt();

DROP TRIGGER IF EXISTS trigger_update_progress_on_grade ON assignment_submissions;
CREATE TRIGGER trigger_update_progress_on_grade
AFTER UPDATE ON assignment_submissions
FOR EACH ROW
EXECUTE FUNCTION update_progress_on_assignment_grade();