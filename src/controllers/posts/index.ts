import { Request, Response, NextFunction } from 'express';
import { postService } from '../../services/posts';

interface CreatePostBody {
  title: string;
  description?: string;
  status?: 'pendiente' | 'en progreso' | 'completado';
  imageUrl?: string;
}

interface UpdatePostBody {
  title?: string;
  description?: string;
  status?: 'pendiente' | 'en progreso' | 'completado';
  imageUrl?: string;
}

export class PostController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await postService.create({
        ...req.body,
        authorId: req.user!.userId,
      });
      res.status(201).json({ data: post, message: 'Post creado' });
    } catch (error) {
      next(error);
    }
  }

  async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const posts = await postService.findAll();
      res.json({ data: posts, message: 'Posts obtenidos' });
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await postService.findById(req.params.id);
      res.json({ data: post, message: 'Post obtenido' });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await postService.update(req.params.id, req.user!.userId, req.body);
      res.json({ data: post, message: 'Post actualizado' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await postService.delete(req.params.id, req.user!.userId, req.user!.role);
      res.json({ data: result, message: 'Post eliminado' });
    } catch (error) {
      next(error);
    }
  }
}

export const postController = new PostController();
