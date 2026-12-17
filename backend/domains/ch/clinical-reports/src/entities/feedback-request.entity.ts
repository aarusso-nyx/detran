// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
export interface FeedbackRequest {
  id: string;
  tenant_id: string;
  report_id: string;
  encounter_id: string;
  patient_id: string;
  professional_id: string;
  requested_by: string;
  legal_result_label: string;
  status: string;
  requested_at: string;
  scheduled_at?: string | null;
  completed_at?: string | null;
  completion_summary?: string | null;
  created_at: string;
  updated_at?: string | null;
}
