-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "nameAr" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "descriptionAr" TEXT,
ADD COLUMN     "nameAr" TEXT,
ADD COLUMN     "searchAr" TEXT NOT NULL DEFAULT '';
