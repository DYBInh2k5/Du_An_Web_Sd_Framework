import {
  Controller,
  Get,
  Query,
  Res,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ExportService } from '../services/export.service';

@ApiTags('Export')
@ApiBearerAuth()
@Controller('students/export')
@UseGuards(JwtAuthGuard)
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('pdf')
  @ApiOperation({ summary: 'Export students data to PDF' })
  @ApiQuery({ name: 'major', required: false })
  @ApiQuery({ name: 'year', required: false })
  @ApiQuery({ name: 'minGpa', required: false })
  @ApiQuery({ name: 'maxGpa', required: false })
  async exportPDF(@Query() filters: any, @Res() res: Response) {
    try {
      const pdfBuffer = await this.exportService.exportToPDF({ format: 'pdf', filters });

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=students-${Date.now()}.pdf`,
        'Content-Length': pdfBuffer.length,
      });

      res.status(HttpStatus.OK).send(pdfBuffer);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Error generating PDF',
        error: error.message,
      });
    }
  }

  @Get('excel')
  @ApiOperation({ summary: 'Export students data to Excel' })
  @ApiQuery({ name: 'major', required: false })
  @ApiQuery({ name: 'year', required: false })
  @ApiQuery({ name: 'minGpa', required: false })
  @ApiQuery({ name: 'maxGpa', required: false })
  async exportExcel(@Query() filters: any, @Res() res: Response) {
    try {
      const excelBuffer = await this.exportService.exportToExcel({
        format: 'excel',
        filters,
      });

      res.set({
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename=students-${Date.now()}.xlsx`,
        'Content-Length': excelBuffer.length,
      });

      res.status(HttpStatus.OK).send(excelBuffer);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Error generating Excel',
        error: error.message,
      });
    }
  }

  @Get('csv')
  @ApiOperation({ summary: 'Export students data to CSV' })
  @ApiQuery({ name: 'major', required: false })
  @ApiQuery({ name: 'year', required: false })
  @ApiQuery({ name: 'minGpa', required: false })
  @ApiQuery({ name: 'maxGpa', required: false })
  async exportCSV(@Query() filters: any, @Res() res: Response) {
    try {
      const csvStream = await this.exportService.exportToCSV({ format: 'excel', filters });

      res.set({
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=students-${Date.now()}.csv`,
      });

      res.status(HttpStatus.OK);
      csvStream.pipe(res);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Error generating CSV',
        error: error.message,
      });
    }
  }
}
