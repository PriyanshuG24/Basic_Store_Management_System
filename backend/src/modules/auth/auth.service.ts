import { z } from "zod";
import { BadRequestError } from "../../lib/error.js";
import { getUser, createUser, updateUserPassword } from "./auth.repository.js";
import {
    comparePassword,
    generateAccessToken,
    hashPassword,
    validatePasswordRequirements,
} from "../../utils/authUtils.js";
const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters long"),
    email: z.email("Invalid email"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(16, "Password must be at most 16 characters long"),
    address: z.string().min(10, "Address must be at least 10 characters long"),
});

const loginSchema = z.object({
    email: z.email("Invalid email"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(16, "Password must be at most 16 characters long"),
});
export async function registerUser(params: {
    username: string;
    email: string;
    password: string;
    address: string;
}) {
    const validatedData = registerSchema.safeParse(params);
    if (!validatedData.success) {
        throw new BadRequestError("Invalid data", validatedData.error.issues);
    }

    const passwordValidation = validatePasswordRequirements(
        validatedData.data.password,
    );
    if (!passwordValidation.isValid) {
        throw new BadRequestError(
            "Password requirements not met",
            passwordValidation.errors.map((error) => ({ message: error })),
        );
    }
    const existingUser = await getUser(validatedData.data.email);
    if (existingUser) {
        throw new BadRequestError("User already exists");
    }
    const username = validatedData.data.username;
    const email = validatedData.data.email;
    const password = validatedData.data.password;
    const address = validatedData.data.address;
    const passwordHash = await hashPassword(password);
    const result = await createUser({
        username,
        email,
        password: passwordHash,
        address,
    });
    return result;
}

export async function loginUser(params: { email: string; password: string }) {
    const validatedData = loginSchema.safeParse(params);
    if (!validatedData.success) {
        throw new BadRequestError("Invalid data", validatedData.error.issues);
    }
    const email = validatedData.data.email;
    const password = validatedData.data.password;
    const user = await getUser(email);
    if (!user) {
        throw new BadRequestError("User does not exist");
    }
    const isPasswordValid = await comparePassword(
        password.toString(),
        user.password_hash.toString(),
    );
    if (!isPasswordValid) {
        throw new BadRequestError("Invalid password");
    }
    const accessToken = await generateAccessToken({
        id: user.id,
        email,
        role: user.role,
    });
    return {
        accessToken,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            address: user.address,
            role: user.role,
        },
    };
}

export async function updateUserPasssword(params: {
    password: string;
    newPassword: string;
    email: string;
}) {
    const { password, newPassword, email } = params;
    const existingUser = await getUser(email);
    if (!existingUser) {
        throw new BadRequestError("User does not exist");
    }
    const passwordValidation = validatePasswordRequirements(newPassword);
    if (!passwordValidation.isValid) {
        throw new BadRequestError(
            "Password requirements not met",
            passwordValidation.errors.map((error) => ({ message: error })),
        );
    }
    const isPasswordValid = await comparePassword(
        password.toString(),
        existingUser.password_hash.toString(),
    );
    if (!isPasswordValid) {
        throw new BadRequestError("Invalid password");
    }
    const passwordHash = await hashPassword(newPassword);
    await updateUserPassword({
        id: existingUser.id,
        password: passwordHash,
    });
    return { message: "Password updated successfully" };
}

export async function getMyProfile(email: string) {
    const profile = await getUser(email);
    if (!profile) {
        throw new BadRequestError("User does not exist");
    }
    return {
        user: {
            id: profile.id,
            username: profile.username,
            email: profile.email,
            address: profile.address,
            role: profile.role,
        },
    };
}
