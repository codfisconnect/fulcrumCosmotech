import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import authRoutes from './authRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import productRoutes from './productRoutes.js';
import technologyRoutes from './technologyRoutes.js';
import addressRoutes from './addressRoutes.js';
import cartRoutes from './cartRoutes.js';
import wishlistRoutes from './wishlistRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import accessRoutes from './accessRoutes.js';
import leadRoutes from './leadRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/technologies', technologyRoutes);
router.use('/addresses', addressRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
// leadRoutes first: its guest POSTs (enquiries/quotes/academy) use
// optionalAuth and its admin routes carry their own guard, while
// accessRoutes applies authenticate globally — mounting access first
// would 401 every guest lead submission.
router.use('/', leadRoutes);
router.use('/', accessRoutes);

export default router;
