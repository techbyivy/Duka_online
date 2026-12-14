import {
    getAllUsersService,
    getUserProfileService,
    getUsersByRoleService,
    addUserService,
    updateUserService,
    deleteUserService,
    loginUserService,
    forgotPasswordService,
    resetUserPasswordService
} from "../Services/userService.js";

// shared try/catch for every handler
const handle = (failMessage, action) => async (req, res) => {
    try {
        await action(req, res);
    } catch (error) {
        console.log(error);
        res.status(400).json({ message: failMessage, error: error.message });
    }
};

export const addUser = handle("Failed to add user", async (req, res) => {
    const user = await addUserService(req.body);
    res.status(201).json({ message: "User was added successfully!!", user });
});

export const loginUser = handle("Login failed", async (req, res) => {
    const token = await loginUserService(req.body);
    res.status(200).json({ message: "Login successful", token });
});

export const getAllUsers = handle("Failed to get users", async (req, res) => {
    const users = await getAllUsersService();
    res.status(200).json({ message: "success", users });
});

export const getUserProfile = handle("Failed to get profile", async (req, res) => {
    const profile = await getUserProfileService(req.params.id);
    res.status(200).json({ message: "success", profile });
});

export const getUsersByRole = handle("Failed to get users", async (req, res) => {
    const users = await getUsersByRoleService(req.params.role);
    res.status(200).json({ message: "success", users });
});

export const updateUser = handle("Failed to update user", async (req, res) => {
    const user = await updateUserService({ ...req.body, userid: req.params.id });
    res.status(200).json({ message: "User updated successfully", user });
});

export const deleteUser = handle("Failed to delete user", async (req, res) => {
    const deletedUser = await deleteUserService(req.params.id);
    res.status(200).json({ message: "User deleted successfully", deletedUser });
});

export const forgotPassword = handle("An error occurred", async (req, res) => {
    await forgotPasswordService(req.body);
    res.status(200).json({ message: "If that email exists, a reset link has been sent" });
});

export const resetPassword = handle("Password reset failed", async (req, res) => {
    await resetUserPasswordService(req.params, req.body);
    res.status(200).json({ message: "Password reset was successful" });
});