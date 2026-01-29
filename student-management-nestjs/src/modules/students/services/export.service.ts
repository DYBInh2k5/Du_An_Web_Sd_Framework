import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as PDFDocument from 'pdfkit';
import * as ExcelJS from 'exceljs';
import { Readable } from 'stream';

interface ExportOptions {
  format: 'pdf' | 'excel';
  filters?: any;
  fields?: string[];
  template?: string;
}

@Injectable()
export class ExportService {
  constructor(
    @InjectModel('Student') private readonly studentModel: Model<any>,
  ) {}

  /**
   * Export students data to PDF format
   */
  async exportToPDF(options: ExportOptions): Promise<Buffer> {
    const students = await this.fetchStudents(options.filters);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
      });

      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
      doc.on('error', reject);

      // Add header
      doc
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('Student Management Report', { align: 'center' });

      doc.moveDown();
      doc
        .fontSize(10)
        .font('Helvetica')
        .text(`Generated on: ${new Date().toLocaleString()}`, {
          align: 'center',
        });

      doc.moveDown(2);

      // Add table header
      const tableTop = doc.y;
      const itemCodeX = 50;
      doc.fontSize(10).font('Helvetica-Bold');

      const headers = ['Name', 'Email', 'Major', 'Year', 'GPA'];
      const columnWidths = [120, 150, 120, 50, 50];
      let currentX = itemCodeX;

      headers.forEach((header, i) => {
        doc.text(header, currentX, tableTop, {
          width: columnWidths[i],
          align: 'left',
        });
        currentX += columnWidths[i];
      });

      // Draw header line
      doc
        .moveTo(itemCodeX, tableTop + 15)
        .lineTo(currentX, tableTop + 15)
        .stroke();

      // Add table rows
      let currentY = tableTop + 25;
      doc.font('Helvetica').fontSize(9);

      students.forEach((student, index) => {
        if (currentY > 700) {
          // Add new page if needed
          doc.addPage();
          currentY = 50;
        }

        currentX = itemCodeX;
        const rowData = [
          student.name || '',
          student.email || '',
          student.major || '',
          student.year?.toString() || '',
          student.gpa?.toFixed(2) || '',
        ];

        rowData.forEach((data, i) => {
          doc.text(data, currentX, currentY, {
            width: columnWidths[i],
            align: 'left',
          });
          currentX += columnWidths[i];
        });

        currentY += 20;
      });

      // Add footer
      const pageCount = doc.bufferedPageRange().count;
      for (let i = 0; i < pageCount; i++) {
        doc.switchToPage(i);
        doc
          .fontSize(8)
          .text(
            `Page ${i + 1} of ${pageCount}`,
            50,
            doc.page.height - 50,
            { align: 'center' },
          );
      }

      doc.end();
    });
  }

  /**
   * Export students data to Excel format
   */
  async exportToExcel(options: ExportOptions): Promise<Buffer> {
    const students = await this.fetchStudents(options.filters);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Student Management System';
    workbook.created = new Date();

    // Main data sheet
    const worksheet = workbook.addWorksheet('Students', {
      properties: { tabColor: { argb: '2563EB' } },
    });

    // Define columns
    worksheet.columns = [
      { header: 'ID', key: '_id', width: 25 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Major', key: 'major', width: 30 },
      { header: 'Year', key: 'year', width: 10 },
      { header: 'GPA', key: 'gpa', width: 10 },
      { header: 'Gender', key: 'gender', width: 10 },
      { header: 'Date of Birth', key: 'dateOfBirth', width: 15 },
      { header: 'City', key: 'city', width: 20 },
      { header: 'Province', key: 'province', width: 20 },
    ];

    // Style header row
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '2563EB' },
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 25;

    // Add data rows
    students.forEach((student) => {
      worksheet.addRow({
        _id: student._id.toString(),
        name: student.name,
        email: student.email,
        phone: student.phone,
        major: student.major,
        year: student.year,
        gpa: student.gpa,
        gender: student.gender,
        dateOfBirth: student.dateOfBirth
          ? new Date(student.dateOfBirth).toLocaleDateString()
          : '',
        city: student.address?.city || '',
        province: student.address?.province || '',
      });
    });

    // Auto-fit columns and add borders
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };

        if (rowNumber > 1) {
          cell.alignment = { vertical: 'middle' };
        }
      });
    });

    // Add summary sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 15 },
    ];

    const summaryData = this.calculateSummary(students);
    Object.entries(summaryData).forEach(([key, value]) => {
      summarySheet.addRow({
        metric: this.formatMetricName(key),
        value: value,
      });
    });

    // Style summary header
    const summaryHeaderRow = summarySheet.getRow(1);
    summaryHeaderRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    summaryHeaderRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '059669' },
    };

    // Add statistics by major sheet
    const majorSheet = workbook.addWorksheet('Statistics by Major');
    const majorStats = this.calculateStatsByMajor(students);

    majorSheet.columns = [
      { header: 'Major', key: 'major', width: 35 },
      { header: 'Count', key: 'count', width: 12 },
      { header: 'Avg GPA', key: 'avgGpa', width: 12 },
      { header: 'Min GPA', key: 'minGpa', width: 12 },
      { header: 'Max GPA', key: 'maxGpa', width: 12 },
    ];

    majorStats.forEach((stat) => {
      majorSheet.addRow(stat);
    });

    // Style major stats header
    const majorHeaderRow = majorSheet.getRow(1);
    majorHeaderRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    majorHeaderRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '7C3AED' },
    };

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  /**
   * Export to CSV format (streaming for large datasets)
   */
  async exportToCSV(options: ExportOptions): Promise<Readable> {
    const students = await this.fetchStudents(options.filters);

    const csvHeader = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'Major',
      'Year',
      'GPA',
      'Gender',
      'Date of Birth',
      'City',
      'Province',
    ].join(',');

    const csvRows = students.map((student) => {
      return [
        student._id.toString(),
        this.escapeCsvValue(student.name),
        this.escapeCsvValue(student.email),
        student.phone || '',
        this.escapeCsvValue(student.major),
        student.year || '',
        student.gpa || '',
        student.gender || '',
        student.dateOfBirth
          ? new Date(student.dateOfBirth).toLocaleDateString()
          : '',
        this.escapeCsvValue(student.address?.city || ''),
        this.escapeCsvValue(student.address?.province || ''),
      ].join(',');
    });

    const csvContent = [csvHeader, ...csvRows].join('\n');
    return Readable.from([csvContent]);
  }

  /**
   * Fetch students based on filters
   */
  private async fetchStudents(filters: any = {}): Promise<any[]> {
    const query = this.studentModel.find(filters);

    return await query.lean().exec();
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummary(students: any[]): Record<string, any> {
    const totalStudents = students.length;
    const avgGpa =
      students.reduce((sum, s) => sum + (s.gpa || 0), 0) / totalStudents || 0;

    const gpaRanges = {
      excellent: students.filter((s) => s.gpa >= 3.5).length,
      good: students.filter((s) => s.gpa >= 3.0 && s.gpa < 3.5).length,
      average: students.filter((s) => s.gpa >= 2.5 && s.gpa < 3.0).length,
      poor: students.filter((s) => s.gpa < 2.5).length,
    };

    const uniqueMajors = new Set(students.map((s) => s.major)).size;

    return {
      totalStudents,
      averageGpa: avgGpa.toFixed(2),
      excellentCount: gpaRanges.excellent,
      goodCount: gpaRanges.good,
      averageCount: gpaRanges.average,
      poorCount: gpaRanges.poor,
      uniqueMajors,
      maleCount: students.filter((s) => s.gender === 'Nam').length,
      femaleCount: students.filter((s) => s.gender === 'Nữ').length,
    };
  }

  /**
   * Calculate statistics by major
   */
  private calculateStatsByMajor(students: any[]): any[] {
    const majorGroups = students.reduce((acc, student) => {
      const major = student.major || 'Unknown';
      if (!acc[major]) {
        acc[major] = [];
      }
      acc[major].push(student);
      return acc;
    }, {});

    return Object.entries(majorGroups).map(([major, studentList]: [string, any[]]) => {
      const gpas = studentList.map((s) => s.gpa || 0).filter((gpa) => gpa > 0);
      return {
        major,
        count: studentList.length,
        avgGpa: (
          gpas.reduce((sum, gpa) => sum + gpa, 0) / gpas.length || 0
        ).toFixed(2),
        minGpa: Math.min(...gpas).toFixed(2),
        maxGpa: Math.max(...gpas).toFixed(2),
      };
    });
  }

  /**
   * Format metric name for display
   */
  private formatMetricName(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }

  /**
   * Escape CSV values
   */
  private escapeCsvValue(value: string): string {
    if (!value) return '';
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  }
}
