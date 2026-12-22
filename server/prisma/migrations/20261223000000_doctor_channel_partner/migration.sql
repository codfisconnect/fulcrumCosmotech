CREATE TYPE "ProductAudience" AS ENUM ('PERSONAL', 'PROFESSIONAL');
CREATE TYPE "VerificationStatus" AS ENUM ('NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "PartnerStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');
CREATE TYPE "CommissionStatus" AS ENUM ('PENDING', 'APPROVED', 'PAID', 'REVERSED');

ALTER TABLE "products" ADD COLUMN "audience" "ProductAudience" NOT NULL DEFAULT 'PERSONAL';
-- Existing skincare inventory was previously presented as professional-use products.
UPDATE "products" SET "audience" = 'PROFESSIONAL';
ALTER TABLE "orders" ADD COLUMN "channelPartnerId" TEXT;
ALTER TABLE "orders" ADD COLUMN "partnerPinCode" TEXT;

CREATE TABLE "doctor_verifications" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "status" "VerificationStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
  "licenseNumber" TEXT,
  "clinicName" TEXT,
  "submittedAt" TIMESTAMP(3),
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT,
  "reviewNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "doctor_verifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "doctor_verification_documents" (
  "id" TEXT NOT NULL,
  "verificationId" TEXT NOT NULL,
  "documentType" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "doctor_verification_documents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "channel_partner_applications" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "businessName" TEXT NOT NULL,
  "contactName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "message" TEXT,
  "status" "PartnerStatus" NOT NULL DEFAULT 'PENDING',
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT,
  "reviewNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "channel_partner_applications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "channel_partners" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "status" "PartnerStatus" NOT NULL DEFAULT 'PENDING',
  "commissionRateBps" INTEGER NOT NULL DEFAULT 0,
  "approvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "channel_partners_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "partner_territories" (
  "id" TEXT NOT NULL,
  "partnerId" TEXT NOT NULL,
  "pinCode" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "partner_territories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "partner_agreements" (
  "id" TEXT NOT NULL,
  "partnerId" TEXT NOT NULL,
  "agreementVersion" TEXT NOT NULL,
  "acceptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "acceptedIp" TEXT,
  CONSTRAINT "partner_agreements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "partner_commissions" (
  "id" TEXT NOT NULL,
  "partnerId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "pinCode" TEXT NOT NULL,
  "rateBps" INTEGER NOT NULL,
  "amountPaise" INTEGER NOT NULL,
  "status" "CommissionStatus" NOT NULL DEFAULT 'PENDING',
  "approvedAt" TIMESTAMP(3),
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "partner_commissions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "doctor_verifications_userId_key" ON "doctor_verifications"("userId");
CREATE INDEX "doctor_verifications_status_submittedAt_idx" ON "doctor_verifications"("status", "submittedAt");
CREATE INDEX "doctor_verification_documents_verificationId_idx" ON "doctor_verification_documents"("verificationId");
CREATE UNIQUE INDEX "channel_partner_applications_userId_key" ON "channel_partner_applications"("userId");
CREATE INDEX "channel_partner_applications_status_createdAt_idx" ON "channel_partner_applications"("status", "createdAt");
CREATE UNIQUE INDEX "channel_partners_userId_key" ON "channel_partners"("userId");
CREATE UNIQUE INDEX "channel_partners_applicationId_key" ON "channel_partners"("applicationId");
CREATE INDEX "channel_partners_status_idx" ON "channel_partners"("status");
CREATE UNIQUE INDEX "partner_territories_pinCode_key" ON "partner_territories"("pinCode");
CREATE INDEX "partner_territories_partnerId_isActive_idx" ON "partner_territories"("partnerId", "isActive");
CREATE UNIQUE INDEX "partner_agreements_partnerId_agreementVersion_key" ON "partner_agreements"("partnerId", "agreementVersion");
CREATE UNIQUE INDEX "partner_commissions_orderId_key" ON "partner_commissions"("orderId");
CREATE INDEX "partner_commissions_partnerId_status_createdAt_idx" ON "partner_commissions"("partnerId", "status", "createdAt");

ALTER TABLE "doctor_verifications" ADD CONSTRAINT "doctor_verifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "doctor_verification_documents" ADD CONSTRAINT "doctor_verification_documents_verificationId_fkey" FOREIGN KEY ("verificationId") REFERENCES "doctor_verifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "channel_partner_applications" ADD CONSTRAINT "channel_partner_applications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "channel_partners" ADD CONSTRAINT "channel_partners_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "channel_partners" ADD CONSTRAINT "channel_partners_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "channel_partner_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "partner_territories" ADD CONSTRAINT "partner_territories_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "channel_partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "partner_agreements" ADD CONSTRAINT "partner_agreements_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "channel_partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "partner_commissions" ADD CONSTRAINT "partner_commissions_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "channel_partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "partner_commissions" ADD CONSTRAINT "partner_commissions_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_channelPartnerId_fkey" FOREIGN KEY ("channelPartnerId") REFERENCES "channel_partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;
