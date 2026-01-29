import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Gender, Major } from '../../../shared/enums';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

@Schema({ timestamps: true })
export class StudentDocument extends Document {
  @Prop({ required: true, unique: true, trim: true })
  studentId!: string;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 100 })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email!: string;

  @Prop({ required: true, match: /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/ })
  phone!: string;

  @Prop({ required: true, enum: Object.values(Major) })
  major!: Major;

  @Prop({ required: true, min: 1, max: 6 })
  year!: number;

  @Prop({ required: true, min: 0, max: 4 })
  gpa!: number;

  @Prop({ enum: Object.values(Gender), default: Gender.OTHER })
  gender!: Gender;

  @Prop()
  dateOfBirth!: Date;

  @Prop({
    type: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
  })
  address?: Address;

  @Prop({ default: '👤' })
  avatar!: string;

  @Prop()
  enrollmentDate!: Date;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop([String])
  notes!: string[];

  @Prop({ default: 1 })
  version!: number;

  @Prop()
  createdAt!: Date;

  @Prop()
  updatedAt!: Date;
}

export const StudentSchema = SchemaFactory.createForClass(StudentDocument);