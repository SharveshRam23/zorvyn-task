const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 10);

  // Create users
  const admin = await prisma.user.create({
    data: {
      name: "Alice Admin",
      email: "admin@zorvyn.com",
      passwordHash: password,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  const analyst = await prisma.user.create({
    data: {
      name: "Bob Analyst",
      email: "analyst@zorvyn.com",
      passwordHash: password,
      role: "ANALYST",
      status: "ACTIVE",
    },
  });

  const viewer = await prisma.user.create({
    data: {
      name: "Carol Viewer",
      email: "viewer@zorvyn.com",
      passwordHash: password,
      role: "VIEWER",
      status: "ACTIVE",
    },
  });

  console.log("✅ Users created");

  // Create transactions across 6 months
  const categories = ["Salaries", "Revenue", "Marketing", "Operations", "Software", "Travel", "Consulting"];
  const transactions = [];

  const monthlyData = [
    { month: 10, year: 2024 },
    { month: 11, year: 2024 },
    { month: 12, year: 2024 },
    { month: 1,  year: 2025 },
    { month: 2,  year: 2025 },
    { month: 3,  year: 2025 },
  ];

  for (const { month, year } of monthlyData) {
    // Income entries
    transactions.push(
      { userId: admin.id, amount: 85000, type: "INCOME",  category: "Revenue",     date: new Date(year, month - 1, 5),  notes: "Monthly client billing" },
      { userId: admin.id, amount: 12000, type: "INCOME",  category: "Consulting",  date: new Date(year, month - 1, 12), notes: "Advisory retainer" },
      // Expense entries
      { userId: admin.id, amount: 42000, type: "EXPENSE", category: "Salaries",    date: new Date(year, month - 1, 1),  notes: "Staff payroll" },
      { userId: admin.id, amount: 8500,  type: "EXPENSE", category: "Marketing",   date: new Date(year, month - 1, 8),  notes: "Ad campaigns" },
      { userId: admin.id, amount: 3200,  type: "EXPENSE", category: "Software",    date: new Date(year, month - 1, 15), notes: "SaaS subscriptions" },
      { userId: admin.id, amount: 1800,  type: "EXPENSE", category: "Operations",  date: new Date(year, month - 1, 20), notes: "Office & utilities" },
      { userId: admin.id, amount: 2100,  type: "EXPENSE", category: "Travel",      date: new Date(year, month - 1, 25), notes: "Client visits" }
    );
  }

  await prisma.transaction.createMany({ data: transactions });

  console.log(`✅ ${transactions.length} transactions created`);
  console.log("\n🔑 Demo credentials (password: password123):");
  console.log("   admin@zorvyn.com    → ADMIN");
  console.log("   analyst@zorvyn.com  → ANALYST");
  console.log("   viewer@zorvyn.com   → VIEWER");
  console.log("\n🚀 Seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
