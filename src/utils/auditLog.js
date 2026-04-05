const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/**
 * Writes an audit log entry.
 * Called after every admin create / update / delete operation.
 *
 * @param {number} userId   - ID of the user performing the action
 * @param {string} action   - e.g. "CREATE", "UPDATE", "DELETE", "ROLE_CHANGE"
 * @param {string} entity   - e.g. "Transaction", "User"
 * @param {number} entityId - PK of the affected record
 */
const logAction = async (userId, action, entity, entityId) => {
  try {
    await prisma.auditLog.create({
      data: { userId, action, entity, entityId },
    });
  } catch (err) {
    // Audit failure must never crash the main request
    console.error("[AuditLog] Failed to write entry:", err.message);
  }
};

module.exports = { logAction };
