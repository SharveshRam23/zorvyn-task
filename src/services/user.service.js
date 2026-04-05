const { PrismaClient } = require("@prisma/client");
const { z } = require("zod");
const { logAction } = require("../utils/auditLog");

const prisma = new PrismaClient();

const safeUser = (u) => ({
  id:        u.id,
  name:      u.name,
  email:     u.email,
  role:      u.role,
  status:    u.status,
  createdAt: u.createdAt,
});

// GET /api/users
const getAllUsers = async () => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  return users.map(safeUser);
};

// PATCH /api/users/:id/role
const updateRole = async (adminId, targetId, body) => {
  const schema = z.object({
    role: z.enum(["VIEWER", "ANALYST", "ADMIN"]),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const err = new Error(parsed.error.errors[0].message);
    err.status = 400;
    throw err;
  }

  const user = await prisma.user.findUnique({ where: { id: targetId } });
  if (!user) {
    const err = new Error("User not found.");
    err.status = 404;
    throw err;
  }

  if (user.id === adminId) {
    const err = new Error("Admins cannot change their own role.");
    err.status = 400;
    throw err;
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data:  { role: parsed.data.role },
  });

  await logAction(adminId, "ROLE_CHANGE", "User", targetId);

  return safeUser(updated);
};

// PATCH /api/users/:id/status
const updateStatus = async (adminId, targetId, body) => {
  const schema = z.object({
    status: z.enum(["ACTIVE", "INACTIVE"]),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const err = new Error(parsed.error.errors[0].message);
    err.status = 400;
    throw err;
  }

  const user = await prisma.user.findUnique({ where: { id: targetId } });
  if (!user) {
    const err = new Error("User not found.");
    err.status = 404;
    throw err;
  }

  if (user.id === adminId) {
    const err = new Error("Admins cannot deactivate their own account.");
    err.status = 400;
    throw err;
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data:  { status: parsed.data.status },
  });

  await logAction(adminId, "STATUS_CHANGE", "User", targetId);

  return safeUser(updated);
};

module.exports = { getAllUsers, updateRole, updateStatus };
