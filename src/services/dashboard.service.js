const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// ─── GET /api/dashboard/summary ──────────────────────────────────────────────
// Total income, total expenses, net balance

const getSummary = async () => {
  const transactions = await prisma.transaction.findMany({
    where: { deletedAt: null },
    select: { amount: true, type: true },
  });

  const totalIncome   = transactions.filter(t => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
  const netBalance    = totalIncome - totalExpenses;
  const txCount       = transactions.length;

  return {
    totalIncome:    parseFloat(totalIncome.toFixed(2)),
    totalExpenses:  parseFloat(totalExpenses.toFixed(2)),
    netBalance:     parseFloat(netBalance.toFixed(2)),
    transactionCount: txCount,
    status: netBalance >= 0 ? "surplus" : "deficit",
  };
};

// ─── GET /api/dashboard/by-category ──────────────────────────────────────────
// Grouped totals per category (ANALYST + ADMIN only)

const getByCategory = async () => {
  const transactions = await prisma.transaction.findMany({
    where: { deletedAt: null },
    select: { amount: true, type: true, category: true },
  });

  const map = {};

  for (const tx of transactions) {
    if (!map[tx.category]) {
      map[tx.category] = { category: tx.category, income: 0, expenses: 0, net: 0, count: 0 };
    }
    if (tx.type === "INCOME")  map[tx.category].income   += tx.amount;
    if (tx.type === "EXPENSE") map[tx.category].expenses += tx.amount;
    map[tx.category].net    = map[tx.category].income - map[tx.category].expenses;
    map[tx.category].count += 1;
  }

  return Object.values(map)
    .map(c => ({
      ...c,
      income:   parseFloat(c.income.toFixed(2)),
      expenses: parseFloat(c.expenses.toFixed(2)),
      net:      parseFloat(c.net.toFixed(2)),
    }))
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
};

// ─── GET /api/dashboard/trends ────────────────────────────────────────────────
// Monthly breakdown for the last N months (ANALYST + ADMIN only)

const getTrends = async (query) => {
  const months = Math.min(24, Math.max(1, parseInt(query.months || "6")));

  const transactions = await prisma.transaction.findMany({
    where: { deletedAt: null },
    select: { amount: true, type: true, date: true },
    orderBy: { date: "asc" },
  });

  const map = {};

  for (const tx of transactions) {
    const key = `${tx.date.getFullYear()}-${String(tx.date.getMonth() + 1).padStart(2, "0")}`;
    if (!map[key]) map[key] = { month: key, income: 0, expenses: 0, net: 0, txCount: 0 };

    if (tx.type === "INCOME")  map[key].income   += tx.amount;
    if (tx.type === "EXPENSE") map[key].expenses += tx.amount;
    map[key].net     = map[key].income - map[key].expenses;
    map[key].txCount += 1;
  }

  const sorted = Object.values(map)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-months)
    .map(m => ({
      ...m,
      income:   parseFloat(m.income.toFixed(2)),
      expenses: parseFloat(m.expenses.toFixed(2)),
      net:      parseFloat(m.net.toFixed(2)),
    }));

  return { months: sorted, periodCount: sorted.length };
};

// ─── GET /api/dashboard/recent ────────────────────────────────────────────────
// Last 10 transactions (all roles)

const getRecent = async () => {
  const transactions = await prisma.transaction.findMany({
    where:   { deletedAt: null },
    take:    10,
    orderBy: { date: "desc" },
    include: { user: { select: { id: true, name: true } } },
  });

  return transactions;
};

module.exports = { getSummary, getByCategory, getTrends, getRecent };
