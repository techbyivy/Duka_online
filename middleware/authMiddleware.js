/**
 * Middleware is a function that runs during the request-response cycle,
 * before the request reaches the controller.
 */
import jwt from "jsonwebtoken";

// protect routes: expects header Authorization: Bearer <token>
export const verifyToken = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ "message": "No token was provided!!" });
    }

    try {
        req.user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ "message": "Invalid or expired token!" });
    }
};

// allow only the listed roles, e.g. authorizeRoles("admin")
export const authorizeRoles = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ "message": "Forbidden Access!!" });
    }
    next();
};

// allow the account owner or an admin
export const selfOrAdmin = (req, res, next) => {
    if (req.user.role === "admin") return next();

    if (String(req.user.userid) !== req.params.id) {
        return res.status(403).json({ "message": "Forbidden Access!!" });
    }

    delete req.body?.newRole; // users can't change their own role
    next();
};