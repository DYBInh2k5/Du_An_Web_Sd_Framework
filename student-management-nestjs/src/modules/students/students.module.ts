import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { ExportController } from './controllers/export.controller';
import { ExportService } from './services/export.service';
import { StudentDocument, StudentSchema } from '../../infrastructure/database/schemas';
import { MongoStudentRepository } from '../../infrastructure/database/repositories';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: StudentDocument.name, schema: StudentSchema },
    ]),
  ],
  controllers: [StudentsController, ExportController],
  providers: [
    StudentsService,
    ExportService,
    MongoStudentRepository,
    {
      provide: 'IStudentRepository',
      useExisting: MongoStudentRepository,
    },
  ],
  exports: [StudentsService, ExportService],
})
export class StudentsModule {}
