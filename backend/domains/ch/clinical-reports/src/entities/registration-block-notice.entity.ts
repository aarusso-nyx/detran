// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
export interface RegistrationBlockNotice {
  id: string;
  tenant_id: string;
  report_id: string;
  source_addendum_id?: string | null;
  encounter_id: string;
  professional_id: string;
  track: string;
  result: string;
  legal_result_label: string;
  inaptitude_until?: string | null;
  recipients: Record<string, unknown>;
  channel: string;
  status: string;
  delivered_at: string;
  created_by: string;
  created_at: string;
  updated_at?: string | null;
}
