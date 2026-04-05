const { PrismaClient } = require("@prisma/client");
const { z } = require("zod");
const { logAction } = require("../utils/auditLog");

const prisma = new PrismaClient();

// ─── Validation Schemas ───────────────────────────────────────────────────────

const createSchema = z.object({
  amount:   z.number().positive("Amount must be a positive number"),
  type:     z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(1, "Category is required"),
  date:     z.string().datetime({ message: "Invalid date. Use ISO 8601 format." }),
  notes:    z.string().optional(),
});

const updateSchema = z.object({
  amount:   z.number().positive().optional(),
  type:     z.enum(["INCOME", "EXPENSE"]).optional(),
  category: z.string().min(1).optional(),
  date:     z.string().datetime().optional(),
  notes:    z.string().optional(),
}).refine((d) => Object.keys(d).length > 0, { message: "At least one field required for update." });

// ─── GET /api/transactions ────────────────────────────────────────────────────

const getAll = async (query) => {
  const {
    page     = "1",
    limit    = "20",
    type,
    category,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    sortBy  = "date",
    sortOrder = "desc",
  } = query;

  const pageNum  = Math.max(1, parseInt(page));
  const pageSize = Math.min(100, Math.max(1, parseInt(limit)));
  const skip     = (pageNum - 1) * pageSize;

  const where = { deletedAt: null };

  if (type)      where.type     = type.toUpperCase();
  if (category)  where.category = { contains: category };
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate)   where.date.lte = new Date(endDate);
  }
  if (minAmount || maxAmount) {
    where.amount = {};
    if (minAmount) where.amount.gte = parseFloat(minAmount);
    if (maxAmount) where.amount.lte = parseFloat(maxAmount);
  }

  const allowedSort = ["date", "amount", "category", "type"];
  const orderField  = allowedSort.includes(sortBy) ? sortBy : "date";

  const [total, transactions] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { [orderField]: sortOrder === "asc" ? "asc" : "desc" },
      include: { user: { select: { id: true, name: true, email: true } } },
    }),
  ]);

  return {
    transactions,
    pagination: {
      total,
      page:      pageNum,
      limit:     pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

// ─── GET /api/transactions/:id ────────────────────────────────────────────────

const getById = async (id) => {
  const tx = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  if (!tx) {
    const err = new Error("Transaction not found.");
    err.status = 404;
    throw err;
  }

  return tx;
};

// ─── POST /api/transactions ───────────────────────────────────────────────────

const create = async (adminId, body) => {
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    const err = new Error(parsed.error.errors[0].message);
    err.status = 400;
    throw err;
  }

  const tx = await prisma.transaction.create({
    data: {
      ...parsed.data,
      date:   new Date(parsed.data.date),
      userId: adminId,
    },
  });

  await logAction(adminId, "CREATE", "Transaction", tx.id);
  return tx;
};

// ─── PATCH /api/transactions/:id ─────────────────────────────────────────────

const update = async (adminId, id, body) => {
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    const err = new Error(parsed.error.errors[0].message);
    err.status = 400;
    throw err;
  }

  const existing = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) {
    const err = new Error("Transaction not found.");
    err.status = 404;
    throw err;
  }

  const data = { ...parsed.data };
  if (data.date) data.date = new Date(data.date);

  const tx = await prisma.transaction.update({ where: { id }, data });

  await logAction(adminId, "UPDATE", "Transaction", id);
  return tx;
};

// ─── DELETE /api/transactions/:id (soft delete) ───────────────────────────────

const softDelete = async (adminId, id) => {
  const existing = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) {
    const err = new Error("Transaction not found.");
    err.status = 404;
    throw err;
  }

  await prisma.transaction.update({
    where: { id },
    data:  { deletedAt: new Date() },
  });

  await logAction(adminId, "DELETE", "Transaction", id);
  return { id, deleted: true };
};

module.exports = { getAll, getById, create, update, softDelete };
