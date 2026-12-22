import { Router, Request, Response, NextFunction } from 'express';
import { QuoteStatus, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/database.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();
const adminOnly = [authenticate, requireRole([Role.ADMIN])];

const academyApplicationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(7).max(30),
  qualification: z.string().trim().min(2).max(160),
  courseTitle: z.string().trim().min(2).max(200),
  city: z.string().trim().max(100).optional().default(''),
});

const enquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(7).max(30),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(5).max(5000),
});

const quoteSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(7).max(30),
  clinicName: z.string().trim().max(160).optional().default(''),
  city: z.string().trim().max(120).optional().default(''),
  interestedDevice: z.string().trim().min(2).max(200),
  notes: z.string().trim().max(3000).optional().default(''),
});

router.post('/academy/applications', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = academyApplicationSchema.parse(req.body);
    const course = await prisma.academyCourse.findFirst({
      where: { title: input.courseTitle, isActive: true },
      select: { id: true },
    });
    const application = await prisma.academyApplication.create({
      data: {
        userId: req.user?.id ?? null,
        courseId: course?.id ?? null,
        courseTitleSnapshot: input.courseTitle,
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        qualification: input.qualification,
        city: input.city,
      },
      select: {
        id: true,
        courseTitleSnapshot: true,
        status: true,
        fullName: true,
        email: true,
        createdAt: true,
      },
    });
    sendSuccess(res, application, 'Academy application submitted successfully.', 201);
  } catch (error) { next(error); }
});

router.post('/enquiries', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = enquirySchema.parse(req.body);
    const enquiry = await prisma.enquiry.create({
      data: {
        userId: req.user?.id ?? null,
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        subject: input.subject,
        message: input.message,
      },
      select: { id: true, subject: true, status: true, createdAt: true },
    });
    sendSuccess(res, enquiry, 'Your enquiry has been submitted successfully.', 201);
  } catch (error) { next(error); }
});

router.post('/quotes', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = quoteSchema.parse(req.body);
    const quote = await prisma.quoteRequest.create({
      data: {
        userId: req.user?.id ?? null,
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        clinicName: input.clinicName || null,
        city: input.city || null,
        interestedDevice: input.interestedDevice,
        notes: input.notes || null,
        status: QuoteStatus.NEW,
      },
      select: { id: true, interestedDevice: true, status: true, createdAt: true },
    });
    sendSuccess(res, quote, 'Your quote request has been submitted successfully.', 201);
  } catch (error) { next(error); }
});

// Admin-only lead inboxes
router.get('/admin/academy-applications', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const applications = await prisma.academyApplication.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: { user: { select: { id: true, fullName: true, email: true } }, course: { select: { title: true } } },
    });
    sendSuccess(res, applications);
  } catch (error) { next(error); }
});

router.put('/admin/academy-applications/:id/status', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({ status: z.enum(['NEW', 'CONTACTED', 'ENROLLED', 'REJECTED']) }).parse(req.body);
    const existing = await prisma.academyApplication.findUnique({ where: { id: req.params.id }, select: { id: true, status: true } });
    if (!existing) throw new HttpError(404, 'Academy application not found.');
    const updated = await prisma.$transaction(async (tx) => {
      const application = await tx.academyApplication.update({ where: { id: existing.id }, data: { status: input.status } });
      await tx.adminActivityLog.create({
        data: { actorId: req.user!.id, action: 'ACADEMY_APPLICATION_STATUS_UPDATED', entityType: 'AcademyApplication', entityId: existing.id, metadata: { fromStatus: existing.status, toStatus: input.status } },
      });
      return application;
    });
    sendSuccess(res, updated, 'Academy application status updated.');
  } catch (error) { next(error); }
});

router.get('/admin/enquiries', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
    sendSuccess(res, enquiries);
  } catch (error) { next(error); }
});

router.put('/admin/enquiries/:id/status', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({ status: z.enum(['NEW', 'CONTACTED', 'CLOSED']) }).parse(req.body);
    const existing = await prisma.enquiry.findUnique({ where: { id: req.params.id }, select: { id: true, status: true } });
    if (!existing) throw new HttpError(404, 'Enquiry not found.');
    const updated = await prisma.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.update({ where: { id: existing.id }, data: { status: input.status } });
      await tx.adminActivityLog.create({
        data: { actorId: req.user!.id, action: 'ENQUIRY_STATUS_UPDATED', entityType: 'Enquiry', entityId: existing.id, metadata: { fromStatus: existing.status, toStatus: input.status } },
      });
      return enquiry;
    });
    sendSuccess(res, updated, 'Enquiry status updated.');
  } catch (error) { next(error); }
});

router.get('/admin/quotes', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const quotes = await prisma.quoteRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
    sendSuccess(res, quotes);
  } catch (error) { next(error); }
});

router.put('/admin/quotes/:id/status', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({ status: z.nativeEnum(QuoteStatus) }).parse(req.body);
    const existing = await prisma.quoteRequest.findUnique({ where: { id: req.params.id }, select: { id: true, status: true } });
    if (!existing) throw new HttpError(404, 'Quote request not found.');
    const updated = await prisma.$transaction(async (tx) => {
      const quote = await tx.quoteRequest.update({ where: { id: existing.id }, data: { status: input.status } });
      await tx.adminActivityLog.create({
        data: { actorId: req.user!.id, action: 'QUOTE_REQUEST_STATUS_UPDATED', entityType: 'QuoteRequest', entityId: existing.id, metadata: { fromStatus: existing.status, toStatus: input.status } },
      });
      return quote;
    });
    sendSuccess(res, updated, 'Quote request status updated.');
  } catch (error) { next(error); }
});

export default router;
