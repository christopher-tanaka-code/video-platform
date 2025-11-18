import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILesson extends Document {
  title: string;
  description: string;
  videoUrl: string;
  duration: number;
  course: mongoose.Types.ObjectId;
  order: number;
  isFree: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILesson>(
  {
    title: { type: String, required: true, trim: true },
    description: String,
    videoUrl: { type: String, required: true },
    duration: { type: Number, default: 0 },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    order: { type: Number, required: true },
    isFree: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default (mongoose.models.Lesson as Model<ILesson>) || mongoose.model<ILesson>('Lesson', LessonSchema);

