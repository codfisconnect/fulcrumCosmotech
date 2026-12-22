import { Router } from 'express';
import { list, add, remove } from '../controllers/wishlistController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', list);
router.post('/items', add);
router.delete('/items/:productId', remove);

export default router;
