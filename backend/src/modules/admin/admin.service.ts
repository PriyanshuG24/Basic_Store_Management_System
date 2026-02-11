import { z } from "zod";
import { BadRequestError } from "../../lib/error.js";
import {
    hashPassword,
    validatePasswordRequirements,
} from "../../utils/authUtils.js";
import {
    insertUserByAdmin,
    insertStoreByAdmin,
    getUserById,
    getUserInDB,
    getStoresInDB,
    getStoreByEmail,
    checkEmailExists,
    checkUsernameExists,
    getUserWithStore,
    getAllCountDetails,
} from "./admin.repository.js";
const createUserSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters long"),
    email: z.email("Invalid email"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(16, "Password must be at most 16 characters long"),
    address: z.string().min(10, "Address must be at least 10 characters long"),
    role: z.enum(["user", "admin", "store_owner"]),
});
export async function createUserByAdmin(params: {
    username: string;
    email: string;
    password: string;
    address: string;
    role: string;
}) {
    const validatedData = createUserSchema.safeParse(params);
    if (!validatedData.success) {
        throw new BadRequestError("Invalid data", validatedData.error.issues);
    }
    const { username, email, password, address, role } = validatedData.data;
    const passwordValidation = validatePasswordRequirements(password);
    if (!passwordValidation.isValid) {
        throw new BadRequestError(
            "Password requirements not met",
            passwordValidation.errors.map((error) => ({ message: error })),
        );
    }
    const passwordHash = await hashPassword(password);

    const emailExists = await checkEmailExists(email);
    if (emailExists) {
        throw new BadRequestError("Email already exists");
    }
    const usernameExists = await checkUsernameExists(username);
    if (usernameExists) {
        throw new BadRequestError("Username already exists");
    }

    const result = await insertUserByAdmin({
        username,
        email,
        password_hash: passwordHash,
        address,
        role,
    });
    return result;
}

export async function createStoreByAdmin(params: {
    store_owner_id: number;
    store_name: string;
    store_email: string;
    store_address: string;
}) {
    const storeOwnerExists = await getUserById(params.store_owner_id);
    if (!storeOwnerExists) {
        throw new BadRequestError("Store owner does not exist");
    }
    const storeExists = await getStoreByEmail(params.store_email);
    if (storeExists) {
        throw new BadRequestError("Store already exists with this email");
    }
    const result = await insertStoreByAdmin(params);
    return result;
}

export async function getUserByAdmin(email: string) {
    const result = await getUserInDB(email);
    return result;
}

export async function getStoreByAdmin() {
    const result = await getStoresInDB();
    return result;
}
export async function getsingleUserById(id: number) {
    const result = await getUserWithStore(id);
    return result;
}

export async function getAllDetails() {
    const result = await getAllCountDetails();
    return result;
}
