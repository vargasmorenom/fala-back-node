import mongoose, { Schema, Model, Document } from 'mongoose';

export type PostStatus = 'pendiente' | 'en progreso' | 'completado';

export interface IPost {
  title: string;
  description?: string;
  status?: PostStatus;
  taskNumber?: number;
  imageUrl?: string;
  author: mongoose.Schema.Types.ObjectId;
  createdAt: mongoose.Schema.Types.Date;
  updatedAt: mongoose.Schema.Types.Date;
}

export interface IPostDocument extends Omit<IPost, 'author' | 'createdAt' | 'updatedAt'>, Document {
  author: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPostModel extends Model<IPostDocument> {}

const postSchema = new Schema<IPostDocument>(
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
    imageUrl: {
      type: String,
      default: undefined,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

postSchema.index({ taskNumber: 1 });
postSchema.index({ status: 1 });
postSchema.index({ author: 1 });

export const Post = mongoose.model<IPostDocument, IPostModel>('Post', postSchema);
