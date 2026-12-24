import { Router, Request, Response, NextFunction } from 'express';
import { CommissionStatus, PartnerStatus, PaymentStatus, Role, VerificationStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { sendSuccess } from '../utils/response.js';
import { verificationDocumentUpload } from '../middleware/upload.js';
import { getVerificationDocumentDeliveryUrl, uploadVerificationDocumentBuffer } from '../services/storageService.js';

const router = Router();
const adminOnly = [authenticate, requireRole([Role.ADMIN])];

const doctorSchema = z.object({
  licenseNumber: z.string().trim().min(3).max(100),
  clinicName: z.string().trim().min(2).max(150),
});

const partnerSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  contactName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(255),
  address: z.string().trim().min(5).max(500),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  message: z.string().trim().max(1500).optional(),
});

router.use(authenticate);

router.get('/admin/stats', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [revenue, totalProducts, totalOrders, pendingOrders, totalCustomers] = await Promise.all([
      prisma.order.aggregate({
        where: { paymentStatus: { in: [PaymentStatus.PAID, PaymentStatus.PARTIALLY_REFUNDED] } },
        _sum: { totalPaise: true, refundedPaise: true },
      }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.order.count(),
      prisma.order.count({ where: { orderStatus: { in: ['PENDING_PAYMENT', 'PLACED', 'CONFIRMED', 'PROCESSING'] } } }),
      prisma.user.count({ where: { role: Role.CUSTOMER, isActive: true } }),
    ]);
    sendSuccess(res, {
      totalRevenue: ((revenue._sum.totalPaise ?? 0) - (revenue._sum.refundedPaise ?? 0)) / 100,
      totalProducts,
      totalOrders,
      pendingOrders,
      totalCustomers,
    });
  } catch (error) { next(error); }
});

router.get('/admin/customers', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [users, paidTotals] = await Promise.all([
      prisma.user.findMany({
        where: { role: Role.CUSTOMER },
        orderBy: { createdAt: 'desc' },
        take: 500,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          clinicName: true,
          isActive: true,
          createdAt: true,
        },
      }),
      prisma.order.groupBy({
        by: ['userId'],
        where: { paymentStatus: { in: [PaymentStatus.PAID, PaymentStatus.PARTIALLY_REFUNDED] } },
        _sum: { totalPaise: true, refundedPaise: true },
      }),
    ]);
    const totals = new Map(paidTotals.map((row) => [
      row.userId,
      Math.max(0, (row._sum.totalPaise ?? 0) - (row._sum.refundedPaise ?? 0)),
    ]));
    sendSuccess(res, users.map((customer) => ({
      ...customer,
      totalSpentPaise: totals.get(customer.id) ?? 0,
    })));
  } catch (error) { next(error); }
});

router.put('/admin/customers/:id/status', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({ isActive: z.boolean() }).parse(req.body);
    const customer = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, role: true, isActive: true },
    });
    if (!customer || customer.role !== Role.CUSTOMER) {
      throw new HttpError(404, 'Customer account not found.');
    }
    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: customer.id },
        data: { isActive: input.isActive },
        select: { id: true, isActive: true },
      });
      await tx.adminActivityLog.create({
        data: {
          actorId: req.user!.id,
          action: 'CUSTOMER_ACCOUNT_STATUS_UPDATED',
          entityType: 'User',
          entityId: customer.id,
          metadata: { previousIsActive: customer.isActive, isActive: input.isActive },
        },
      });
      return user;
    });
    sendSuccess(res, updated, 'Customer account status updated.');
  } catch (error) { next(error); }
});

router.get('/doctor-verification/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const verification = await prisma.doctorVerification.findUnique({
      where: { userId: req.user.id },
      select: {
        id: true, status: true, licenseNumber: true, clinicName: true,
        submittedAt: true, reviewedAt: true, reviewNote: true,
        documents: { select: { id: true, documentType: true, originalName: true, sizeBytes: true, createdAt: true } },
      },
    });
    sendSuccess(res, verification ?? { status: VerificationStatus.NOT_SUBMITTED, documents: [] });
  } catch (error) { next(error); }
});

router.post('/doctor-verification', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = doctorSchema.parse(req.body);
    const existing = await prisma.doctorVerification.findUnique({ where: { userId: req.user.id } });
    if (existing?.status === VerificationStatus.APPROVED) {
      throw new HttpError(409, 'Your professional account is already verified.');
    }
    const verification = await prisma.doctorVerification.upsert({
      where: { userId: req.user.id },
      create: {
        userId: req.user.id,
        licenseNumber: input.licenseNumber,
        clinicName: input.clinicName,
        status: VerificationStatus.PENDING,
        submittedAt: new Date(),
      },
      update: {
        licenseNumber: input.licenseNumber,
        clinicName: input.clinicName,
        status: VerificationStatus.PENDING,
        submittedAt: new Date(),
        reviewedAt: null,
        reviewedById: null,
        reviewNote: null,
      },
      select: { id: true, status: true, submittedAt: true },
    });
    sendSuccess(res, verification, 'Professional verification request submitted.', 201);
  } catch (error) { next(error); }
});

router.post('/doctor-verification/documents', verificationDocumentUpload.single('document'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const file = req.file;
    if (!file) throw new HttpError(400, 'Choose a document to upload.');
    const input = z.object({
      documentType: z.enum(['MEDICAL_LICENSE', 'CLINIC_REGISTRATION', 'OTHER']),
    }).parse(req.body);
    const verification = await prisma.doctorVerification.findUnique({ where: { userId: req.user.id }, select: { id: true, status: true } });
    if (!verification || verification.status === VerificationStatus.APPROVED) {
      throw new HttpError(409, 'Submit your professional details before uploading documents.');
    }
    const stored = await uploadVerificationDocumentBuffer(file.buffer, file.originalname);
    const document = await prisma.doctorVerificationDocument.create({
      data: {
        verificationId: verification.id,
        documentType: input.documentType,
        storageKey: stored.storageKey,
        originalName: file.originalname.slice(0, 255),
        mimeType: file.mimetype,
        sizeBytes: file.size,
      },
      select: { id: true, documentType: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true },
    });
    sendSuccess(res, document, 'Verification document uploaded securely.', 201);
  } catch (error) { next(error); }
});

router.post('/channel-partners/apply', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = partnerSchema.parse(req.body);
    const existing = await prisma.channelPartnerApplication.findUnique({ where: { userId: req.user.id } });
    if (existing?.status === PartnerStatus.APPROVED) throw new HttpError(409, 'Your channel partner application is already approved.');
    const application = await prisma.channelPartnerApplication.upsert({
      where: { userId: req.user.id },
      create: { userId: req.user.id, ...input, email: input.email.toLowerCase() },
      update: { ...input, email: input.email.toLowerCase(), status: PartnerStatus.PENDING, reviewedAt: null, reviewedById: null, reviewNote: null },
      select: { id: true, status: true, businessName: true, createdAt: true },
    });
    sendSuccess(res, application, 'Channel partner application submitted.', 201);
  } catch (error) { next(error); }
});

router.get('/channel-partners/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const application = await prisma.channelPartnerApplication.findUnique({ where: { userId: req.user.id } });
    const partner = await prisma.channelPartner.findUnique({
      where: { userId: req.user.id },
      include: {
        territories: { where: { isActive: true }, orderBy: { pinCode: 'asc' } },
        agreements: { orderBy: { acceptedAt: 'desc' } },
        commissions: {
          orderBy: { createdAt: 'desc' },
          take: 100,
          include: { order: { select: { orderNumber: true, orderStatus: true, paymentStatus: true, createdAt: true } } },
        },
      },
    });
    sendSuccess(res, { application, partner });
  } catch (error) { next(error); }
});

router.get('/channel-partners/me/commissions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const partner = await prisma.channelPartner.findUnique({ where: { userId: req.user.id }, select: { id: true } });
    if (!partner) throw new HttpError(404, 'Channel partner account not found.');
    const commissions = await prisma.partnerCommission.findMany({
      where: { partnerId: partner.id },
      orderBy: { createdAt: 'desc' },
      include: { order: { select: { orderNumber: true, orderStatus: true, paymentStatus: true, createdAt: true } } },
    });
    sendSuccess(res, commissions);
  } catch (error) { next(error); }
});

router.post('/channel-partners/me/agreement', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({ agreementVersion: z.string().trim().min(1).max(40) }).parse(req.body);
    const partner = await prisma.channelPartner.findUnique({ where: { userId: req.user.id }, select: { id: true, status: true } });
    if (!partner || partner.status !== PartnerStatus.APPROVED) throw new HttpError(403, 'An approved channel partner account is required.');
    const agreement = await prisma.partnerAgreement.upsert({
      where: { partnerId_agreementVersion: { partnerId: partner.id, agreementVersion: input.agreementVersion } },
      create: { partnerId: partner.id, agreementVersion: input.agreementVersion, acceptedIp: req.ip },
      update: {},
    });
    sendSuccess(res, agreement, 'Agreement acceptance recorded.');
  } catch (error) { next(error); }
});

router.get('/admin/channel-partners/applications', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const applications = await prisma.channelPartnerApplication.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, fullName: true, email: true, channelPartner: { select: { id: true, status: true } } } } },
    });
    sendSuccess(res, applications);
  } catch (error) { next(error); }
});

router.post('/admin/channel-partners/applications/:id/review', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({
      status: z.enum(['APPROVED', 'REJECTED']),
      reviewNote: z.string().trim().max(1000).optional(),
      commissionRateBps: z.number().int().min(0).max(10000).optional(),
    }).parse(req.body);
    if (input.status === 'APPROVED' && (!input.commissionRateBps || input.commissionRateBps < 1)) {
      throw new HttpError(400, 'Set a commission rate greater than 0 basis points before approving a partner.');
    }
    const application = await prisma.channelPartnerApplication.findUnique({ where: { id: req.params.id } });
    if (!application) throw new HttpError(404, 'Application not found.');
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.channelPartnerApplication.update({
        where: { id: application.id },
        data: { status: input.status, reviewedAt: new Date(), reviewedById: req.user!.id, reviewNote: input.reviewNote ?? null },
      });
      if (input.status === 'REJECTED') {
        await tx.channelPartner.updateMany({
          where: { userId: application.userId },
          data: { status: PartnerStatus.REJECTED },
        });
      }
      if (input.status === 'APPROVED') {
        await tx.channelPartner.upsert({
          where: { userId: application.userId },
          create: {
            userId: application.userId,
            applicationId: application.id,
            status: PartnerStatus.APPROVED,
            commissionRateBps: input.commissionRateBps ?? 0,
            approvedAt: new Date(),
          },
          update: {
            status: PartnerStatus.APPROVED,
            commissionRateBps: input.commissionRateBps ?? 0,
            approvedAt: new Date(),
          },
        });
      }
      await tx.adminActivityLog.create({
        data: { actorId: req.user!.id, action: 'CHANNEL_PARTNER_APPLICATION_REVIEWED', entityType: 'ChannelPartnerApplication', entityId: application.id, metadata: { status: input.status, commissionRateBps: input.commissionRateBps ?? null } },
      });
      return updated;
    });
    sendSuccess(res, result, 'Channel partner application reviewed.');
  } catch (error) { next(error); }
});

router.put('/admin/channel-partners/:partnerId/territories', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = z.object({ pinCodes: z.array(z.string().regex(/^\d{6}$/)).min(1).max(500) }).parse(req.body);
    const pinCodes = [...new Set(input.pinCodes)];
    if (pinCodes.length !== input.pinCodes.length) throw new HttpError(400, 'Duplicate PIN codes were provided.');
    const partner = await prisma.channelPartner.findUnique({ where: { id: req.params.partnerId }, select: { id: true, status: true } });
    if (!partner || partner.status !== PartnerStatus.APPROVED) throw new HttpError(404, 'Approved channel partner not found.');
    const assigned = await prisma.partnerTerritory.findMany({
      where: { pinCode: { in: pinCodes }, isActive: true, partnerId: { not: partner.id } },
      select: { pinCode: true },
    });
    if (assigned.length) throw new HttpError(409, 'One or more PIN codes are already assigned to another active territory.');
    await prisma.$transaction(async (tx) => {
      await tx.partnerTerritory.updateMany({ where: { partnerId: partner.id, isActive: true }, data: { isActive: false } });
      for (const pinCode of pinCodes) {
        await tx.partnerTerritory.upsert({
          where: { pinCode },
          create: { partnerId: partner.id, pinCode, isActive: true },
          update: { partnerId: partner.id, isActive: true, assignedAt: new Date() },
        });
      }
      await tx.adminActivityLog.create({
        data: { actorId: req.user!.id, action: 'PARTNER_TERRITORIES_UPDATED', entityType: 'ChannelPartner', entityId: partner.id, metadata: { pinCodes } },
      });
    }, { isolationLevel: 'Serializable' });
    sendSuccess(res, { count: pinCodes.length, pinCodes }, 'Partner PIN-code territories updated.');
  } catch (error) { next(error); }
});

router.get('/admin/channel-partners/commissions', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const commissions = await prisma.partnerCommission.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        partner: { select: { id: true, user: { select: { fullName: true, email: true } } } },
        order: { select: { id: true, orderNumber: true, orderStatus: true, paymentStatus: true, createdAt: true } },
      },
      take: 500,
    });
    sendSuccess(res, commissions);
  } catch (error) { next(error); }
});

router.post('/admin/channel-partners/commissions/:id/status', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({
      status: z.enum(['APPROVED', 'PAID', 'REVERSED']),
      note: z.string().trim().min(3).max(500).optional(),
    }).parse(req.body);
    const existing = await prisma.partnerCommission.findUnique({
      where: { id: req.params.id },
      select: { id: true, status: true, amountPaise: true, orderId: true, partnerId: true },
    });
    if (!existing) throw new HttpError(404, 'Commission record not found.');
    if (existing.status === input.status) {
      sendSuccess(res, existing, 'Commission status already matches.');
      return;
    }
    const allowed =
      (existing.status === CommissionStatus.PENDING && (input.status === 'APPROVED' || input.status === 'REVERSED')) ||
      (existing.status === CommissionStatus.APPROVED && (input.status === 'PAID' || input.status === 'REVERSED'));
    if (!allowed) {
      throw new HttpError(409, 'Invalid commission transition. Pending can be approved or reversed; approved can be paid or reversed. Paid commissions require a separate recovery process.');
    }
    if (input.status === 'PAID' && !input.note) {
      throw new HttpError(400, 'Add a payout reference or note before marking a commission as paid.');
    }
    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.partnerCommission.update({
        where: { id: existing.id },
        data: {
          status: input.status,
          ...(input.status === 'APPROVED' ? { approvedAt: new Date() } : {}),
          ...(input.status === 'PAID' ? { paidAt: new Date() } : {}),
        },
      });
      await tx.adminActivityLog.create({
        data: {
          actorId: req.user!.id,
          action: 'PARTNER_COMMISSION_STATUS_UPDATED',
          entityType: 'PartnerCommission',
          entityId: existing.id,
          metadata: { fromStatus: existing.status, toStatus: input.status, orderId: existing.orderId, amountPaise: existing.amountPaise, note: input.note ?? null },
        },
      });
      return result;
    });
    sendSuccess(res, updated, 'Commission status updated.');
  } catch (error) { next(error); }
});

router.get('/admin/doctor-verifications', ...adminOnly, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const requests = await prisma.doctorVerification.findMany({
      orderBy: { submittedAt: 'desc' },
      include: { user: { select: { id: true, fullName: true, email: true, phone: true } }, documents: { select: { id: true, documentType: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true } } },
    });
    sendSuccess(res, requests);
  } catch (error) { next(error); }
});

router.get('/admin/doctor-verification-documents/:documentId/download', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const document = await prisma.doctorVerificationDocument.findUnique({
      where: { id: req.params.documentId },
      select: { storageKey: true, originalName: true },
    });
    if (!document) throw new HttpError(404, 'Verification document not found.');
    sendSuccess(res, { url: getVerificationDocumentDeliveryUrl(document.storageKey), fileName: document.originalName });
  } catch (error) { next(error); }
});

router.post('/admin/doctor-verifications/:id/review', ...adminOnly, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const input = z.object({
      status: z.enum(['APPROVED', 'REJECTED']),
      reviewNote: z.string().trim().max(1000).optional(),
    }).parse(req.body);
    const verification = await prisma.doctorVerification.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { documents: true } } },
    });
    if (!verification) throw new HttpError(404, 'Doctor verification request not found.');
    if (input.status === 'APPROVED' && verification._count.documents === 0) {
      throw new HttpError(400, 'At least one supporting document is required before approval.');
    }
    const updated = await prisma.$transaction(async (tx) => {
      const reviewed = await tx.doctorVerification.update({
        where: { id: verification.id },
        data: { status: input.status, reviewedAt: new Date(), reviewedById: req.user!.id, reviewNote: input.reviewNote ?? null },
        select: { id: true, status: true, reviewedAt: true, reviewNote: true },
      });
      await tx.adminActivityLog.create({
        data: { actorId: req.user!.id, action: 'DOCTOR_VERIFICATION_REVIEWED', entityType: 'DoctorVerification', entityId: verification.id, metadata: { status: input.status } },
      });
      return reviewed;
    });
    sendSuccess(res, updated, 'Doctor verification reviewed.');
  } catch (error) { next(error); }
});

export default router;
