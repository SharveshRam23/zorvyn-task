const express = require("express");
const app = express();

app.use(express.json());

// Routes
app.use("/api/auth",         require("./routes/auth.routes"));
app.use("/api/users",        require("./routes/user.routes"));
app.use("/api/transactions", require("./routes/transaction.routes"));
app.use("/api/dashboard",    require("./routes/dashboard.routes"));

// Root & favicon handler to prevent browser 404 errors
app.get("/", (req, res) => res.json({ success: true, message: "Welcome to ZorvynLedger API. Please use /api endpoints." }));
app.get("/favicon.ico", (req, res) => res.status(204).end());

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.message);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

module.exports = app;
