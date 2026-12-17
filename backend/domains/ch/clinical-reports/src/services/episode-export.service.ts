// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
import { Injectable } from '@nestjs/common';
import { EpisodeExportRepository } from '../repositories/episode-export.repository.js';
import type { EpisodeExport } from '../entities/episode-export.entity.js';
import type { CreateEpisodeExportDto } from '../dto/create-episode-export.dto.js';

@Injectable()
export class EpisodeExportService {
  constructor(private readonly repository: EpisodeExportRepository) {}
  findAll(): Promise<EpisodeExport[]> {
    return this.repository.findAll();
  }
  findOne(id: string): Promise<EpisodeExport> {
    return this.repository.findOne(id);
  }
  create(dto: CreateEpisodeExportDto): Promise<EpisodeExport> {
    return this.repository.create(dto);
  }
  update(
    id: string,
    dto: Partial<CreateEpisodeExportDto>,
  ): Promise<EpisodeExport> {
    return this.repository.update(id, dto);
  }
  remove(id: string): Promise<void> {
    return this.repository.remove(id);
  }
}
