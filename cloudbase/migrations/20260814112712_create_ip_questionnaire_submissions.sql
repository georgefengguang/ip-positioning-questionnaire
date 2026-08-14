CREATE TABLE public.ip_questionnaire_submissions (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  schema_version integer NOT NULL DEFAULT 1,
  consent boolean NOT NULL,
  answers jsonb NOT NULL
);

CREATE INDEX ip_questionnaire_submissions_created_at_idx
  ON public.ip_questionnaire_submissions (created_at DESC);

GRANT ALL ON public.ip_questionnaire_submissions TO service_role;

ALTER TABLE public.ip_questionnaire_submissions ENABLE ROW LEVEL SECURITY;

