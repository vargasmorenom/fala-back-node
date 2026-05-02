import { Router } from 'express';
import { postController } from '../../controllers/posts';
import { validaToken } from '../../middlewares/validaToken';
import { validaAdmin } from '../../middlewares/validaAdmin';
import { validate } from '../../middlewares/validate';
import { createPostSchema, updatePostSchema } from '../../schemas/post.schemas';

const router = Router();

router.get('/', postController.findAll.bind(postController));
router.get('/:id', postController.findById.bind(postController));
router.post('/', validaToken, validate(createPostSchema), postController.create.bind(postController));
router.put('/:id', validaToken, validate(updatePostSchema), postController.update.bind(postController));
router.delete('/:id', validaToken, validaAdmin, postController.delete.bind(postController));

export default router;
