import { PostService } from '../../services/posts/index';
import { Post } from '../../models/Post';

jest.mock('../../models/Post', () => ({
  Post: {
    findOne: jest.fn(),
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

const AUTHOR_ID = '507f1f77bcf86cd799439011';
const POST_ID = '507f1f77bcf86cd799439022';

const mockPost = {
  _id: POST_ID,
  title: 'Tarea de prueba',
  description: 'Descripción de prueba',
  status: 'pendiente' as const,
  taskNumber: 1,
  author: { toString: () => AUTHOR_ID },
};

describe('PostService', () => {
  let service: PostService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PostService();
  });

  describe('create', () => {
    it('crea un post con taskNumber incrementado', async () => {
      (Post.findOne as jest.Mock).mockReturnValue({
        sort: jest.fn().mockResolvedValue({ taskNumber: 5 }),
      });
      (Post.create as jest.Mock).mockResolvedValue({ ...mockPost, taskNumber: 6 });

      const result = await service.create({
        title: 'Nueva tarea',
        authorId: AUTHOR_ID,
      });

      expect(result.taskNumber).toBe(6);
      expect(Post.create as jest.Mock).toHaveBeenCalledTimes(1);
    });

    it('asigna taskNumber 1 cuando no hay posts previos', async () => {
      (Post.findOne as jest.Mock).mockReturnValue({
        sort: jest.fn().mockResolvedValue(null),
      });
      (Post.create as jest.Mock).mockResolvedValue({ ...mockPost, taskNumber: 1 });

      const result = await service.create({
        title: 'Primera tarea',
        authorId: AUTHOR_ID,
      });

      expect(result.taskNumber).toBe(1);
    });
  });

  describe('findAll', () => {
    it('devuelve todos los posts ordenados por fecha', async () => {
      (Post.find as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue([mockPost]),
        }),
      });

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Tarea de prueba');
    });
  });

  describe('findById', () => {
    it('devuelve el post si existe', async () => {
      (Post.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockPost),
      });

      const result = await service.findById(POST_ID);

      expect(result._id).toBe(POST_ID);
    });

    it('lanza POST_NOT_FOUND si el post no existe', async () => {
      (Post.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.findById('nonexistent-id')
      ).rejects.toMatchObject({ code: 'POST_NOT_FOUND' });
    });
  });

  describe('update', () => {
    it('actualiza el post si el usuario es el autor', async () => {
      const updated = { ...mockPost, title: 'Tarea actualizada' };
      (Post.findById as jest.Mock).mockResolvedValue(mockPost);
      (Post.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(updated),
      });

      const result = await service.update(POST_ID, AUTHOR_ID, { title: 'Tarea actualizada' });

      expect(result?.title).toBe('Tarea actualizada');
    });

    it('lanza POST_NOT_FOUND si el post no existe', async () => {
      (Post.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        service.update(POST_ID, AUTHOR_ID, { title: 'X' })
      ).rejects.toMatchObject({ code: 'POST_NOT_FOUND' });
    });

    it('lanza UNAUTHORIZED si el usuario no es el autor', async () => {
      (Post.findById as jest.Mock).mockResolvedValue(mockPost);

      await expect(
        service.update(POST_ID, 'otro-user-id', { title: 'X' })
      ).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    });
  });

  describe('delete', () => {
    it('elimina el post si el usuario es el autor', async () => {
      (Post.findById as jest.Mock).mockResolvedValue(mockPost);
      (Post.findByIdAndDelete as jest.Mock).mockResolvedValue(null);

      const result = await service.delete(POST_ID, AUTHOR_ID, 'user');

      expect(result).toEqual({ message: 'Post eliminado' });
    });

    it('permite a un admin eliminar cualquier post', async () => {
      (Post.findById as jest.Mock).mockResolvedValue(mockPost);
      (Post.findByIdAndDelete as jest.Mock).mockResolvedValue(null);

      const result = await service.delete(POST_ID, 'otro-user-id', 'admin');

      expect(result).toEqual({ message: 'Post eliminado' });
    });

    it('lanza POST_NOT_FOUND si el post no existe', async () => {
      (Post.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        service.delete('nonexistent-id', AUTHOR_ID, 'user')
      ).rejects.toMatchObject({ code: 'POST_NOT_FOUND' });
    });

    it('lanza UNAUTHORIZED si el usuario no es autor ni admin', async () => {
      (Post.findById as jest.Mock).mockResolvedValue(mockPost);

      await expect(
        service.delete(POST_ID, 'otro-user-id', 'user')
      ).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    });
  });
});
