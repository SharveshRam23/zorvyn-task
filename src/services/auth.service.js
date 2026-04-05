const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const { z } = require("zod");

const prisma = new PrismaClient();

// ─── Validation Schemas ───────────────────────────────────────────────────────

const registerSchema = z.object({
  name:     z.string().min(2, "Name must be at least 2 characters"),
  email:    z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role:     z.enum(["VIEWER", "ANALYST", "ADMIN"]).optional().default("VIEWER"),
});

const loginSchema = z.object({
  email:    z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

const safeUser = (user) => ({
  id:        user.id,
  name:      user.name,
  email:     user.email,
  role:      user.role,
  status:    user.status,
  createdAt: user.createdAt,
});

// ─── Service Functions ────────────────────────────────────────────────────────

const register = async (body) => {
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const err = new Error(parsed.error.errors[0].message);
    err.status = 400;
    throw err;
  }

  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error("Email already registered.");
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
  });

  const token = signToken(user);
  return { user: safeUser(user), token };
};

const login = async (body) => {
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const err = new Error(parsed.error.errors[0].message);
    err.status = 400;
    throw err;
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error("Invalid email or password.");
    err.status = 401;
    throw err;
  }

  if (user.status === "INACTIVE") {
    const err = new Error("Your account has been deactivated. Contact an administrator.");
    err.status = 403;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error("Invalid email or password.");
    err.status = 401;
    throw err;
  }

  const token = signToken(user);
  return { user: safeUser(user), token };
};

module.exports = { register, login };
