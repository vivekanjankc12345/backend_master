import { sequelize } from "../models/index.js";

const statements = [
  'ALTER TABLE "Activities" ADD COLUMN IF NOT EXISTS "subject" VARCHAR(255);',
  'ALTER TABLE "Activities" ADD COLUMN IF NOT EXISTS "scheduledAt" TIMESTAMPTZ;',
  'ALTER TABLE "Activities" ADD COLUMN IF NOT EXISTS "durationMinutes" INTEGER;',
  'ALTER TABLE "Activities" ADD COLUMN IF NOT EXISTS "location" VARCHAR(255);',
  'ALTER TABLE "Activities" ADD COLUMN IF NOT EXISTS "outcome" TEXT;',
];

export const ensureActivitySchema = async () => {
  for (const sql of statements) {
    await sequelize.query(sql);
  }
};

