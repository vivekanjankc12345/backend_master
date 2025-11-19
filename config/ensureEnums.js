import { sequelize } from "../models/index.js";

export const ensureEnums = async () => {
  const query = `
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_enum e ON t.oid = e.enumtypid
        WHERE t.typname = 'enum_Leads_status' AND e.enumlabel = 'lost'
      ) THEN
        ALTER TYPE "enum_Leads_status" ADD VALUE 'lost';
      END IF;
    END$$;
  `;

  try {
    await sequelize.query(query);
  } catch (err) {
    console.error("ensureEnums failed:", err.message);
    throw err;
  }
};

