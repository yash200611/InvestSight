import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { RegisterInput, LoginInput, RefreshInput } from './auth.schema';

interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
}

interface RefreshTokenRecord {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revoked: boolean;
}

interface AuthTokens {
  token: string;
  refresh_token: string;
}

interface AuthResponse extends AuthTokens {
  user_id: string;
}

const users: UserRecord[] = [];
const refreshTokens: RefreshTokenRecord[] = [];

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_DAYS = 7;

function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-secret-change-me';
}

function generateId() {
  return crypto.randomUUID();
}

function hashRefreshToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function issueTokens(userId: string): AuthTokens {
  const payload = { sub: userId };
  const token = jwt.sign(payload, getJwtSecret(), { expiresIn: ACCESS_TOKEN_TTL });

  const refreshToken = crypto.randomBytes(48).toString('hex');
  const tokenHash = hashRefreshToken(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

  refreshTokens.push({
    userId,
    tokenHash,
    expiresAt,
    revoked: false,
  });

  return { token, refresh_token: refreshToken };
}

export class AuthError extends Error {
  status: number;
  code: string;

  constructor(code: string, status: number) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const existing = users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (existing) {
    throw new AuthError('email_already_registered', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user: UserRecord = {
    id: generateId(),
    email: input.email,
    name: input.name,
    passwordHash,
    createdAt: new Date(),
  };

  users.push(user);

  const tokens = issueTokens(user.id);

  return {
    user_id: user.id,
    ...tokens,
  };
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (!user) {
    throw new AuthError('invalid_credentials', 401);
  }

  const match = await bcrypt.compare(input.password, user.passwordHash);
  if (!match) {
    throw new AuthError('invalid_credentials', 401);
  }

  const tokens = issueTokens(user.id);

  return {
    user_id: user.id,
    ...tokens,
  };
}

export async function refresh(input: RefreshInput): Promise<AuthTokens> {
  const tokenHash = hashRefreshToken(input.refresh_token);
  const stored = refreshTokens.find((t) => t.tokenHash === tokenHash);

  if (!stored || stored.revoked) {
    throw new AuthError('invalid_refresh_token', 401);
  }

  if (stored.expiresAt.getTime() < Date.now()) {
    throw new AuthError('refresh_token_expired', 401);
  }

  const tokens = issueTokens(stored.userId);

  stored.revoked = true;

  return tokens;
}
