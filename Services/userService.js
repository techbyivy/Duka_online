import {
    getAllUsersModel,
    getUsersByRoleModel,
    getUserProfileModel,
    getUserByEmailModel,
    getUserByResetTokenModel,
    addUserModel,
    updateUserModel,
    deleteUserModel,
    saveResetTokenModel,
    resetPasswordModel
} from "../Models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// remove sensitive fields before returning a user
const safeUser = ({ password, reset_token, reset_token_expires, ...user }) => user;

const findUser = async (userid) => {
    const user = await getUserProfileModel(userid);
    if (!user) throw new Error("User not found!");
    return user;
};

export const addUserService = async ({ username, fullname, email, password, role }) => {
    if (!username || !fullname || !email || !password || !role) {
        throw new Error("All fields are required!!");
    }
    const passwordHash = await bcrypt.hash(password, 12);
    return addUserModel(username, fullname, email, passwordHash, role);
};

export const getAllUsersService = async () => getAllUsersModel();

export const getUsersByRoleService = async (role) => getUsersByRoleModel(role);

export const getUserProfileService = async (userid) => safeUser(await findUser(userid));

export const updateUserService = async ({ userid, newUsername, newFullname, newEmail, newPassword, newRole }) => {
    const user = await findUser(userid);

    return updateUserModel({
        userid,
        username: newUsername || user.username,
        fullname: newFullname || user.fullname,
        email: newEmail || user.email,
        password: newPassword ? await bcrypt.hash(newPassword, 12) : user.password,
        role: newRole || user.role
    });
};

export const deleteUserService = async (userid) => {
    await findUser(userid);
    return deleteUserModel(userid);
};

export const loginUserService = async ({ email, password }) => {
    if (!email || !password) throw new Error("Email and password are required!");

    const user = await getUserByEmailModel(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new Error("Invalid email or password");
    }

    return jwt.sign(
        { userid: user.userid, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
};

export const forgotPasswordService = async ({ email }) => {
    if (!email) throw new Error("Email is required!");

    const user = await getUserByEmailModel(email);
    if (!user) return;

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await saveResetTokenModel(email, hashToken(token), expiresAt);

    // local testing only; email this link later
    console.log(`http://localhost:3001/reset-password/${token}`);
};

export const resetUserPasswordService = async ({ token }, { newPassword }) => {
    if (!token || !newPassword) throw new Error("Token and new password are required!");

    const user = await getUserByResetTokenModel(hashToken(token));
    if (!user) throw new Error("Invalid or expired token");

    await resetPasswordModel(user.userid, await bcrypt.hash(newPassword, 12));
};