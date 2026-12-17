// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
import { Injectable } from '@nestjs/common';
import { RegistrationBlockNoticeRepository } from '../repositories/registration-block-notice.repository.js';
import type { RegistrationBlockNotice } from '../entities/registration-block-notice.entity.js';
import type { CreateRegistrationBlockNoticeDto } from '../dto/create-registration-block-notice.dto.js';

@Injectable()
export class RegistrationBlockNoticeService {
  constructor(private readonly repository: RegistrationBlockNoticeRepository) {}
  findAll(): Promise<RegistrationBlockNotice[]> {
    return this.repository.findAll();
  }
  findOne(id: string): Promise<RegistrationBlockNotice> {
    return this.repository.findOne(id);
  }
  create(
    dto: CreateRegistrationBlockNoticeDto,
  ): Promise<RegistrationBlockNotice> {
    return this.repository.create(dto);
  }
  update(
    id: string,
    dto: Partial<CreateRegistrationBlockNoticeDto>,
  ): Promise<RegistrationBlockNotice> {
    return this.repository.update(id, dto);
  }
  remove(id: string): Promise<void> {
    return this.repository.remove(id);
  }
}
