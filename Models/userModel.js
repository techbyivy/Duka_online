import pool from "../Db/db.js"; 

const SAFE = "userid, username, fullname, email, role";

const one = async (sql, values) => (await pool.query(sql, values)).rows[0];
const many = async (sql, values) => (await pool.query(sql, values)).rows;

export const getAllUsersModel = () => many(`SELECT ${SAFE} FROM users`);

export const getUsersByRoleModel = (role) =>
    many(`SELECT ${SAFE} FROM users WHERE role = $1`, [role]);

export const getUserProfileModel = (userid) =>
    one("SELECT * FROM users WHERE userid = $1", [userid]);

export const getUserByEmailModel = (email) =>
    one("SELECT * FROM users WHERE email = $1", [email]);

export const getUserByResetTokenModel = (tokenHash) =>
    one("SELECT * FROM users WHERE reset_token = $1 AND reset_token_expires > NOW()", [tokenHash]);

export const addUserModel = (username, fullname, email, password, role) =>
    one(
        `INSERT INTO users (username, fullname, email, password, role)
         VALUES ($1, $2, $3, $4, $5) RETURNING ${SAFE}`,
        [username, fullname, email, password, role]
    );

export const updateUserModel = ({ userid, username, fullname, email, password, role }) =>
    one(
        `UPDATE users SET username = $1, fullname = $2, email = $3, password = $4, role = $5
         WHERE userid = $6 RETURNING ${SAFE}`,
        [username, fullname, email, password, role, userid]
    );

export const deleteUserModel = (userid) =>
    one(`DELETE FROM users WHERE userid = $1 RETURNING ${SAFE}`, [userid]);

export const saveResetTokenModel = (email, tokenHash, expiresAt) =>
    one("UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE email = $3",
        [tokenHash, expiresAt, email]);

export const resetPasswordModel = (userid, password) =>
    one("UPDATE users SET password = $1, reset_token = NULL, reset_token_expires = NULL WHERE userid = $2",
        [password, userid]);