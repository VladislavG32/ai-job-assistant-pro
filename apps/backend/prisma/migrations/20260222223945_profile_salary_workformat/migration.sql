-- CreateEnum
CREATE TYPE "SalaryCurrency" AS ENUM ('RUB', 'USD', 'EUR');

-- CreateEnum
CREATE TYPE "SalaryPeriod" AS ENUM ('MONTH', 'YEAR');

-- CreateEnum
CREATE TYPE "WorkFormat" AS ENUM ('REMOTE', 'HYBRID', 'OFFICE');

-- AlterTable
ALTER TABLE "user_profiles" ADD COLUMN     "expected_salary_max" INTEGER,
ADD COLUMN     "expected_salary_min" INTEGER,
ADD COLUMN     "salary_currency" "SalaryCurrency" NOT NULL DEFAULT 'RUB',
ADD COLUMN     "salary_period" "SalaryPeriod" NOT NULL DEFAULT 'MONTH',
ADD COLUMN     "work_format" "WorkFormat";
