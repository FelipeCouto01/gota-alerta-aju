CREATE TABLE public.alertas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo_alerta TEXT NOT NULL,
  bairro TEXT,
  pressao_mca NUMERIC,
  vazao_m3h NUMERIC,
  vibracao_rmss NUMERIC,
  hora_leitura TEXT,
  lido_em TIMESTAMPTZ,
  origem TEXT NOT NULL DEFAULT 'n8n',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX alertas_lido_em_idx ON public.alertas (COALESCE(lido_em, criado_em) DESC);

GRANT SELECT ON public.alertas TO anon;
GRANT ALL ON public.alertas TO service_role;

ALTER TABLE public.alertas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "alertas_select_public" ON public.alertas
  FOR SELECT TO anon, authenticated
  USING (true);