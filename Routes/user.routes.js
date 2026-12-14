import express from "express";
import {
    getAllUsers,
    getUserProfile,
    getUsersByRole,
    addUser,
    updateUser,
    deleteUser,
    loginUser,
    forgotPassword,
    resetPassword
} from "../controllers/usercontroller.js";
import { verifyToken, authorizeRoles, selfOrAdmin } from "../middleware/authMiddleware.js";

const route = express.Router();

// public
route.post("/login", loginUser);
// public sign-up
route.post("/register", (req, res, next) => {
    req.body = { ...req.body, role: "buyer" };
    next();
}, addUser);

route.post("/forgot-password", forgotPassword);
route.post("/reset-password/:token", resetPassword);

// admin only
route.get("/all-users", verifyToken, authorizeRoles("admin"), getAllUsers);
route.get("/role/:role", verifyToken, authorizeRoles("admin"), getUsersByRole);
route.post("/add-user", verifyToken, authorizeRoles("admin"), addUser);
route.delete("/delete/:id", verifyToken, authorizeRoles("admin"), deleteUser);

// owner or admin
route.get("/:id", verifyToken, selfOrAdmin, getUserProfile);
route.put("/update/:id", verifyToken, selfOrAdmin, updateUser);

export default route;