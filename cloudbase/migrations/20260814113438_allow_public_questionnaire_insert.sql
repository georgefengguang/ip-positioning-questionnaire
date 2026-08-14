GRANT INSERT ON public.ip_questionnaire_submissions TO anon;

CREATE POLICY ip_questionnaire_insert_anon
  ON public.ip_questionnaire_submissions
  FOR INSERT
  TO anon
  WITH CHECK (
    consent = true
    AND jsonb_typeof(answers) = 'object'
    AND octet_length(answers::text) <= 50000
  );

