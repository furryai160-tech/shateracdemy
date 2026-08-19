import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ExemptionsService } from './exemptions.service';
import { CreateExemptionDto } from './dto/create-exemption.dto';
import { UpdateExemptionStatusDto } from './dto/update-exemption-status.dto';

@Controller('exemptions')
@UseGuards(AuthGuard('jwt'))
export class ExemptionsController {
  constructor(private readonly exemptionsService: ExemptionsService) {}

  /**
   * تقديم طلب إعفاء جديد بواسطة الطالب
   */
  @Post()
  create(@Request() req: any, @Body() dto: CreateExemptionDto) {
    const userId = req.user.userId || req.user.id;
    return this.exemptionsService.create(userId, dto);
  }

  /**
   * استرجاع جميع طلبات الطالب المسجل
   */
  @Get('my')
  getMyRequests(@Request() req: any) {
    const userId = req.user.userId || req.user.id;
    return this.exemptionsService.getMyRequests(userId);
  }

  /**
   * جلب قائمة المعلمين والدورات لاختيار المدرس المستهدف
   */
  @Get('teachers-courses')
  getTeachersAndCourses(@Request() req: any) {
    const userId = req.user.userId || req.user.id;
    return this.exemptionsService.getTeachersAndCourses(userId);
  }

  /**
   * إحصائيات طلبات الإعفاء للمعلم
   */
  @Get('stats')
  getStats(@Request() req: any) {
    return this.exemptionsService.getStats(req.user);
  }

  /**
   * جلب قائمة الطلبات للمعلم أو الإدارة
   */
  @Get()
  getTeacherExemptions(
    @Request() req: any,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.exemptionsService.getTeacherExemptions(req.user, status, search);
  }

  /**
   * اتخاذ قرار بشأن الطلب (قبول أو رفض مع ملاحظات وإجراءات)
   */
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Request() req: any,
    @Body() dto: UpdateExemptionStatusDto,
  ) {
    return this.exemptionsService.updateStatus(id, req.user, dto);
  }
}
