import mongoose from 'mongoose';
import { Post, IPostDocument, IPostModel } from '../../models/Post';

interface CreatePostData {
  title: string;
  description?: string;
  status?: 'pendiente' | 'en progreso' | 'completado';
  imageUrl?: string;
  authorId: string;
}

interface UpdatePostData {
  title?: string;
  description?: string;
  status?: 'pendiente' | 'en progreso' | 'completado';
  imageUrl?: string;
}

export class PostService {
  async create(data: CreatePostData) {
    const lastPost = await Post.findOne().sort({ taskNumber: -1 });
    const taskNumber = lastPost && lastPost.taskNumber ? lastPost.taskNumber + 1 : 1;

    const post = await (Post as IPostModel).create({
      ...data,
      author: new mongoose.Types.ObjectId(data.authorId),
      taskNumber,
    });

    return post;
  }

  async findAll() {
    const posts = await Post.find()
      .populate('author', 'name email')
      .sort({ createdAt: -1 });
    return posts;
  }

  async findById(postId: string) {
    const post = await Post.findById(postId).populate('author', 'name email');
    if (!post) {
      const error = new Error('Post no encontrado') as Error & { code?: string };
      error.code = 'POST_NOT_FOUND';
      throw error;
    }
    return post;
  }

  async update(postId: string, userId: string, data: UpdatePostData) {
    const post = await Post.findById(postId);
    if (!post) {
      const error = new Error('Post no encontrado') as Error & { code?: string };
      error.code = 'POST_NOT_FOUND';
      throw error;
    }

    if (post.author.toString() !== userId) {
      const error = new Error('No autorizado') as Error & { code?: string };
      error.code = 'UNAUTHORIZED';
      throw error;
    }

    const updatedPost = await Post.findByIdAndUpdate(postId, data, { new: true })
      .populate('author', 'name email');
    
    return updatedPost;
  }

  async delete(postId: string, userId: string, role: string) {
    const post = await Post.findById(postId);
    if (!post) {
      const error = new Error('Post no encontrado') as Error & { code?: string };
      error.code = 'POST_NOT_FOUND';
      throw error;
    }

    if (post.author.toString() !== userId && role !== 'admin') {
      const error = new Error('No autorizado') as Error & { code?: string };
      error.code = 'UNAUTHORIZED';
      throw error;
    }

    await Post.findByIdAndDelete(postId);
    return { message: 'Post eliminado' };
  }
}

export const postService = new PostService();