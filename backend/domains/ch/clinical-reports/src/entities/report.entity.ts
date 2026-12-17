// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
export interface Report {
  id: string;
  tenant_id: string;
  encounter_id: string;
  kind: string;
  source_exam_id: string;
  content_sha256: string;
  storage_document_id: string;
  artifact_sha256: string;
  signer_professional_id: string;
  signer_name: string;
  signer_council: string;
  signature_level: string;
  signature_format: string;
  signed_at: string;
  tsa_time: string;
  certificate_validation_source: string;
  certificate_validation_status: string;
  certificate_validated_at: string;
  created_at: string;
  updated_at?: string | null;
}
