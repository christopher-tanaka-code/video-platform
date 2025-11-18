import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  title: string;
  description: string;
  instructor: mongoose.Types.ObjectId;
  thumbnail: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  isPaid: boolean;
  isPublished: boolean;
  enrolledStudents: mongoose.Types.ObjectId[];
  sections: ISection[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ISection {
  _id?: mongoose.Types.ObjectId;
  title: string;
  lessons: mongoose.Types.ObjectId[];
  order: number;
}

const SectionSchema = new Schema({
  title: { type: String, required: true },
  lessons: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
  order: { type: Number, required: true },
});

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    instructor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    thumbnail: String,
    category: {
      type: String,
      required: true,
      enum: ['programming', 'design', 'business', 'marketing', 'data-science', 'other'],
    },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    price: { type: Number, default: 0 },
    isPaid: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    enrolledStudents: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    sections: [SectionSchema],
  },
  { timestamps: true }
);

export default (mongoose.models.Course as Model<ICourse>) || mongoose.model<ICourse>('Course', CourseSchema);

