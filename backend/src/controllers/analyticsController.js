import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getBorrowingTrends,
  getOverviewAnalytics,
  getPopularBooksReport,
} from '../services/analyticsService.js';

export const overview = asyncHandler(async (_req, res) => {
  const metrics = await getOverviewAnalytics();
  res.json({ success: true, metrics });
});

export const borrowingTrends = asyncHandler(async (_req, res) => {
  const trends = await getBorrowingTrends();
  res.json({ success: true, items: trends });
});

export const popularBooks = asyncHandler(async (_req, res) => {
  const items = await getPopularBooksReport();
  res.json({ success: true, items });
});
