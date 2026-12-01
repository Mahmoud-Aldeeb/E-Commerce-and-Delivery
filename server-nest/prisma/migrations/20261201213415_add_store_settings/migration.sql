-- CreateTable
CREATE TABLE "StoreSettings" (
    "id" TEXT NOT NULL DEFAULT 'store',
    "deliveryFeeMinor" INTEGER NOT NULL,
    "freeDeliveryThresholdMinor" INTEGER NOT NULL,
    "taxRateBps" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreSettings_pkey" PRIMARY KEY ("id")
);



-- Only one row can exist, and the numbers must make sense (the same idea as the wallet balance check)
ALTER TABLE "StoreSettings" ADD CONSTRAINT "StoreSettings_single_row" CHECK ("id" = 'store');
ALTER TABLE "StoreSettings" ADD CONSTRAINT "StoreSettings_valid_numbers"
  CHECK ("deliveryFeeMinor" >= 0 AND "freeDeliveryThresholdMinor" >= 0 AND "taxRateBps" BETWEEN 0 AND 10000);

-- The first values: 50.00 delivery, free above 1,000.00, 14% tax. The admin changes them later
INSERT INTO "StoreSettings" ("id", "deliveryFeeMinor", "freeDeliveryThresholdMinor", "taxRateBps", "updatedAt")
VALUES ('store', 5000, 100000, 1400, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;