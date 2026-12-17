// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
import { Injectable } from '@nestjs/common';
import { FeedbackRequestRepository } from '../repositories/feedback-request.repository.js';
import type { FeedbackRequest } from '../entities/feedback-request.entity.js';
import type { CreateFeedbackRequestDto } from '../dto/create-feedback-request.dto.js';

@Injectable()
export class FeedbackRequestService {
  constructor(private readonly repository: FeedbackRequestRepository) {}
  findAll(): Promise<FeedbackRequest[]> {
    return this.repository.findAll();
  }
  findOne(id: string): Promise<FeedbackRequest> {
    return this.repository.findOne(id);
  }
  create(dto: CreateFeedbackRequestDto): Promise<FeedbackRequest> {
    return this.repository.create(dto);
  }
  update(
    id: string,
    dto: Partial<CreateFeedbackRequestDto>,
  ): Promise<FeedbackRequest> {
    return this.repository.update(id, dto);
  }
  remove(id: string): Promise<void> {
    return this.repository.remove(id);
  }
}
