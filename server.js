require("dotenv").config();
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n🚀 ZorvynLedger API running on http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || "development"}`);
  console.log(`   Database    : SQLite via Prisma`);
  console.log(`\n📡 Available route groups:`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/users              (admin)`);
  console.log(`   GET  /api/transactions        (all roles)`);
  console.log(`   POST /api/transactions        (admin)`);
  console.log(`   GET  /api/dashboard/summary   (all roles)`);
  console.log(`\nPress Ctrl+C to stop.\n`);
});
