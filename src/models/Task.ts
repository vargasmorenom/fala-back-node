import mongoose, { Schema, Model, Document } from 'mongoose';

export type TaskStatus = 'pendiente' | 'en progreso' | 'completado';

export interface ITask {
  title: string;
  description?: string;
  status?: TaskStatus;
  taskNumber?: number;
  createdAt: mongoose.Schema.Types.Date;
  updatedAt: mongoose.Schema.Types.Date;
}

export interface ITaskDocument extends Omit<ITask, 'createdAt' | 'updatedAt'>, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface ITaskModel extends Model<ITaskDocument> {}

const taskSchema = new Schema<ITaskDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: undefined,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pendiente', 'en progreso', 'completado'],
        message: 'Estado inválido',
      },
      default: 'pendiente',
    },
    taskNumber: {
      type: Number,
      default: undefined,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

taskSchema.index({ taskNumber: 1 });
taskSchema.index({ status: 1 });

export const Task = mongoose.model<ITaskDocument, ITaskModel>('Task', taskSchema);
