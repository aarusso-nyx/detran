// ADR-0073 — entrega dos resultados de exame ao RENACH, chamada pelo outbox
// para cada item reclamado. Não conhece fila nem agenda.
import { Inject, Injectable } from '@nestjs/common';
import { RequestContext } from '@stynx-nyx/core';
import { Database } from '@stynx-nyx/data';
import type {
  OutboxDispatcherPort,
  OutboxRow,
  OutboxTransportEvidence,
} from '@stynx-nyx/outbox';
import type {
  RenachPort,
  SubmitMedicalExamInput,
  SubmitPsychologicalEvaluationInput,
} from '@detran/senatran-adapter';
import { withTenantContext } from '@detran/shared';
import {
  TransmissionDelivery,
  TransmissionDeliveryError,
  type SqlTransaction,
} from './transmission-outbox.js';

export const PEC_RENACH_PORT = Symbol('PEC_RENACH_PORT');

type RenachPayload = { reportId?: string; addendumId?: string; kind?: string };

interface ReportTransmissionSource {
  report_id: string;
  kind: 'MEDICAL' | 'PSYCH';
  artifact_sha256: string;
  signed_at: string;
  renach_process_key: string | null;
  renach_process_type:
    | 'FIRST_LICENSE'
    | 'RENEWAL'
    | 'CATEGORY_CHANGE'
    | 'CATEGORY_ADDITION'
    | null;
  current_category: string | null;
  requested_category: string | null;
  appointment_id: string | null;
  clinic_code: string;
  clinic_cnpj: string;
  patient_cpf: string;
  patient_name: string;
  patient_birth_date: string | null;
  examiner_cpf: string | null;
  council_type: string | null;
  council_number: string | null;
  council_state: string | null;
  performed_at: string;
  result: string;
  valid_until: string | null;
  restrictions: Array<{ code: string; description?: string }>;
}

@Injectable()
export class RenachTransmissionDispatcher implements OutboxDispatcherPort {
  private readonly protocols = new WeakMap<OutboxRow, string>();

  constructor(
    private readonly database: Database,
    private readonly requestContext: RequestContext,
    private readonly delivery: TransmissionDelivery,
    @Inject(PEC_RENACH_PORT) private readonly renach: RenachPort,
  ) {}

  async send(row: OutboxRow): Promise<void> {
    await this.sendEvent(row);
  }

  async sendEvent(row: OutboxRow): Promise<OutboxTransportEvidence> {
    const payload = row.payload as RenachPayload;
    let request:
      SubmitMedicalExamInput | SubmitPsychologicalEvaluationInput | undefined;
    try {
      const source = await this.loadSource(
        payload.reportId,
        payload.addendumId,
      );
      if (payload.kind !== source.kind) {
        throw new Error(
          `Outbox report kind ${String(payload.kind)} does not match ${source.kind}`,
        );
      }
      request = this.toRequest(source);
      await this.delivery.pinConnection(row);
      const context = this.requestContext.snapshot();
      const integrationContext = {
        tenantId: context.tenantId,
        actorId: context.actorId,
        correlationId: context.requestId,
        metadata: { idempotencyKey: row.idempotencyKey },
      };
      const receipt =
        requestKind(request) === 'MEDICAL'
          ? await this.renach.submitMedicalExam(
              request as SubmitMedicalExamInput,
              integrationContext,
            )
          : await this.renach.submitPsychologicalEvaluation(
              request as SubmitPsychologicalEvaluationInput,
              integrationContext,
            );
      await this.transaction((tx) => this.delivery.settle(tx, row, receipt));
      if (receipt.protocol) this.protocols.set(row, receipt.protocol);
      return this.delivery.evidence({ request, protocol: receipt.protocol });
    } catch (error) {
      throw new TransmissionDeliveryError(
        error instanceof Error ? error.message : String(error),
        this.delivery.evidence({
          request: request ?? payload,
          providerCode: providerCode(error),
        }),
        { cause: error },
      );
    }
  }

  /** Protocol of a row this instance has just delivered. */
  protocolOf(row: OutboxRow): string | undefined {
    return this.protocols.get(row);
  }

  private async loadSource(
    reportId: string | undefined,
    addendumId: string | undefined,
  ): Promise<ReportTransmissionSource> {
    if (!reportId) throw new Error('Outbox item has no reportId');
    const result = await this.transaction((tx) =>
      tx.query<ReportTransmissionSource>(
        `select report.id as report_id, report.kind,
                coalesce(addendum.artifact_sha256, report.artifact_sha256)
                  as artifact_sha256,
                coalesce(addendum.signed_at, report.signed_at) as signed_at,
                encounter.renach_process_key,
                encounter.renach_process_type, encounter.current_category,
                encounter.requested_category, encounter.appointment_id,
                clinic.code as clinic_code, clinic.cnpj as clinic_cnpj,
                patient.national_id as patient_cpf, patient.name as patient_name,
                patient.birth_date as patient_birth_date,
                professional.document_cpf as examiner_cpf,
                professional.council_type, professional.council_number,
                professional.council_state,
                coalesce(medical.performed_at, psychological.performed_at) as performed_at,
                coalesce(addendum.content->>'result', medical.result,
                         psychological.result) as result,
                coalesce(medical.valid_until, psychological.valid_until) as valid_until,
                coalesce((
                  select jsonb_agg(jsonb_build_object(
                           'code', restriction_code.code,
                           'description', restriction_code.legal_label
                         ) order by restriction_code.code)
                    from ch.encounter_restriction applied
                    join ch.restriction_code restriction_code
                      on restriction_code.id = applied.restriction_code_id
                   where applied.encounter_id = encounter.id
                ), '[]'::jsonb) as restrictions
           from ch.report report
           join ch.encounter encounter on encounter.id = report.encounter_id
           join ch.clinic clinic on clinic.id = encounter.clinic_id
           join ch.patient patient on patient.id = encounter.patient_id
           join ch.professional professional
             on professional.id = report.signer_professional_id
           left join ch.medical_exam medical
             on report.kind = 'MEDICAL' and medical.id = report.source_exam_id
           left join ch.psychological_exam psychological
             on report.kind = 'PSYCH' and psychological.id = report.source_exam_id
           left join ch.report_addendum addendum
             on addendum.id = $2 and addendum.report_id = report.id
            and addendum.status = 'SIGNED'
          where report.id = $1
            and ($2::uuid is null or addendum.id is not null)`,
        [reportId, addendumId ?? null],
      ),
    );
    const source = result.rows[0];
    if (!source) throw new Error(`Report ${reportId} not found`);
    return source;
  }

  private toRequest(
    source: ReportTransmissionSource,
  ): SubmitMedicalExamInput | SubmitPsychologicalEvaluationInput {
    const required = {
      renachNumber: source.renach_process_key,
      appointmentId: source.appointment_id,
      examinerCpf: source.examiner_cpf,
      councilNumber: source.council_number,
      councilState: source.council_state,
    };
    for (const [field, value] of Object.entries(required)) {
      if (!value) throw new Error(`RENACH transmission requires ${field}`);
    }
    const common = {
      renachNumber: source.renach_process_key as string,
      appointmentId: source.appointment_id as string,
      clinic: { code: source.clinic_code, cnpj: source.clinic_cnpj },
      examiner: {
        cpf: source.examiner_cpf as string,
        councilNumber: source.council_number as string,
        state: source.council_state as string,
      },
      performedAt: source.performed_at,
      validUntil: source.valid_until ?? undefined,
      signature: {
        hash: source.artifact_sha256,
        signedAt: source.signed_at,
      },
    };
    if (source.kind === 'MEDICAL') {
      if (source.council_type !== 'CRM')
        throw new Error('Medical RENACH result requires a CRM examiner');
      if (!source.renach_process_type || !source.patient_birth_date) {
        throw new Error(
          'Medical RENACH result requires process type and driver birth date',
        );
      }
      return {
        ...common,
        driver: {
          cpf: source.patient_cpf,
          name: source.patient_name,
          birthDate: source.patient_birth_date,
        },
        process: {
          type: source.renach_process_type,
          currentCategory: source.current_category ?? undefined,
          requestedCategory: source.requested_category ?? undefined,
        },
        result: medicalResult(source.result),
        restrictions: source.restrictions,
      };
    }
    if (source.council_type !== 'CRP')
      throw new Error('Psychological RENACH result requires a CRP examiner');
    return { ...common, result: psychologicalResult(source.result) };
  }

  private transaction<T>(
    work: (transaction: SqlTransaction) => Promise<T>,
  ): Promise<T> {
    return withTenantContext(this.database, this.requestContext, (tx) =>
      work(tx as SqlTransaction),
    );
  }
}

function providerCode(error: unknown): string | undefined {
  const code =
    typeof error === 'object' && error !== null && 'providerCode' in error
      ? (error as { providerCode?: unknown }).providerCode
      : undefined;
  return code ? String(code) : undefined;
}

function medicalResult(result: string): SubmitMedicalExamInput['result'] {
  if (
    result === 'APTO' ||
    result === 'APTO_COM_RESTRICOES' ||
    result === 'INAPTO_TEMPORARIO' ||
    result === 'INAPTO'
  ) {
    return result;
  }
  throw new Error(`Unsupported medical RENACH result: ${result}`);
}

function psychologicalResult(
  result: string,
): SubmitPsychologicalEvaluationInput['result'] {
  if (
    result === 'APTO' ||
    result === 'INAPTO_TEMPORARIO' ||
    result === 'INAPTO'
  ) {
    return result;
  }
  throw new Error(`Unsupported psychological RENACH result: ${result}`);
}

function requestKind(
  request: SubmitMedicalExamInput | SubmitPsychologicalEvaluationInput,
): 'MEDICAL' | 'PSYCH' {
  return 'driver' in request ? 'MEDICAL' : 'PSYCH';
}
