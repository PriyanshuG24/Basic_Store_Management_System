import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { env } from "../config/env.js";

export function validatePasswordRequirements(password: string): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (password.length < 8 || password.length > 16) {
        errors.push("Password must be 8-16 characters long");
    }

    if (!/[A-Z]/.test(password)) {
        errors.push("Password must include at least one uppercase letter");
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.push("Password must include at least one special character");
    }

    if (!/[0-9]/.test(password)) {
        errors.push("Password must include at least one digit");
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
}
export async function generateAccessToken(params: {
    id: number;
    email: string;
    role: string;
}) {
    const token = jwt.sign(params, env.JWT_SECRET, { expiresIn: "1h" });
    return token;
}

export async function verifyAccessToken(token: string) {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    return decoded;
}

export async function hashPassword(password: string) {
    const passwordHash = await argon2.hash(password);
    return passwordHash;
}

export async function comparePassword(password: string, hashPassword: string) {
    return await argon2.verify(hashPassword, password);
}
