// Generated from BP-CH-REPORTS-001 v1.3.0 sha256:205d3417641cdca2bde036a480f29d02c05cf421ac5adfc8f6bba2668029ce5f
import { Controller, Get, Param } from '@nestjs/common';
import { Action, Resource } from '@detran/shared';
import { RegistrationBlockNoticeService } from '../services/registration-block-notice.service.js';

@Controller('v1/ch/registration-block-notices')
@Resource('ch:registration-block-notice')
export class RegistrationBlockNoticeController {
  constructor(private readonly service: RegistrationBlockNoticeService) {}
  @Get() @Action('read') list() {
    return this.service.findAll();
  }
  @Get(':id') @Action('read') get(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
