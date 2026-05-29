import { Controller, Get, Post, Body, Param, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DepartmentsService } from './departments.service';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  findAll() {
    return this.departmentsService.findAll();
  }

  @Post()
  create(@Body() body: { name: string; code?: string }) {
    return this.departmentsService.create(body.name, body.code);
  }

  @Post('update')
  update(@Body() body: { oldName: string; newName: string; code?: string }) {
    return this.departmentsService.update(body.oldName, body.newName, body.code);
  }

  @Post('delete')
  delete(@Body('name') name: string) {
    return this.departmentsService.delete(name);
  }

  @Post('check-employees')
  checkEmployees(@Body('name') name: string) {
    return this.departmentsService.checkEmployees(name);
  }

  @Post('import-excel')
  @UseInterceptors(FileInterceptor('file'))
  async importExcel(@UploadedFile() file: Express.Multer.File) {
    const departments = this.departmentsService.parseExcel(file.buffer);
    return { departments };
  }

  @Post('save-imported')
  async saveImported(@Body('departments') departments: string[]) {
    return this.departmentsService.importDepartments(departments);
  }

  @Get('employees/:department')
  getEmployeesByDepartment(@Param('department') department: string) {
    return this.departmentsService.getEmployeesByDepartment(decodeURIComponent(department));
  }

  @Post('assign-manager')
  assignManager(@Body() body: { userId: number; department: string }) {
    return this.departmentsService.assignManager(body.userId, body.department);
  }

  @Post('revoke-manager')
  revokeManager(@Body() body: { userId: number }) {
    return this.departmentsService.revokeManager(body.userId);
  }
}
