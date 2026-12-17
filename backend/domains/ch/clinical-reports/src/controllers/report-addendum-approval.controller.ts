// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
import { Controller, Get, Param } from '@nestjs/common';
import { Action, Resource } from '@detran/shared';
import { ReportAddendumApprovalService } from '../services/report-addendum-approval.service.js';

@Controller('v1/ch/report-addendum-approvals')
@Resource('ch:report-addendum-approval')
export class ReportAddendumApprovalController {
  constructor(private readonly service: ReportAddendumApprovalService) {}
  @Get() @Action('read') list() {
    return this.service.findAll();
  }
  @Get(':id') @Action('read') get(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
