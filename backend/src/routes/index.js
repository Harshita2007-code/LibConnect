import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import bookRoutes, { copyRouter } from './bookRoutes.js';
import userRoutes from './userRoutes.js';
import loanRoutes from './loanRoutes.js';
import requestRoutes from './requestRoutes.js';
import reservationRoutes from './reservationRoutes.js';
import announcementRoutes from './announcementRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import {
  digitalBookRouter,
  readingProgressRouter,
  studyMateRouter,
  readingListRouter,
} from './readingRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import auditRoutes from './auditRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    service: 'libconnect-api',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/copies', copyRouter);
router.use('/users', userRoutes);
router.use('/loans', loanRoutes);
router.use('/requests', requestRoutes);
router.use('/reservations', reservationRoutes);
router.use('/announcements', announcementRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reading-lists', readingListRouter);
router.use('/reading-progress', readingProgressRouter);
router.use('/digital-books', digitalBookRouter);
router.use('/studymate', studyMateRouter);
router.use('/analytics', analyticsRoutes);
router.use('/settings', settingsRoutes);
router.use('/audit-logs', auditRoutes);

export default router;
