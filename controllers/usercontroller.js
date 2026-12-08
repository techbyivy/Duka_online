import pool from "../Db/db.js"
import bcrypt from "bcryptjs";

//get all users
export const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM users`);
        return res.json(result.rows)
    } catch (error) {
        return res.status(400).json({ "error": `An error occured ${error.message}` })
    }
}

//get user profile
export const getUserProfile = async (req, res) => {
    try {
        const { id } = req.params
        const result = await pool.query(`SELECT * FROM users WHERE userid = $1`, [id])

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found!!" })
        }

        return res.json(result.rows[0])
    } catch (error) {
        return res.status(500).json({ error: `An error occured ${error.message}` })
    }
}

//get user by role
export const getUsersByRole = async (req, res) => {
    try {
        const { role } = req.params
        const result = await pool.query(`SELECT * FROM users WHERE role = $1`, [role])

        if (result.rows.length === 0) {
            return res.status(404).json({ error: `role of ${role} does not exist` })
        }

        return res.json(result.rows)
    } catch (error) {
        return res.status(500).json({ error: `An error occured ${error.message}` })
    }
}

//add new user
export const addUser = async (req, res) => {
    try {
        const { username, fullname, email, password, role } = req.body;

        //field validation
        if (!username || !fullname || !email || !password || !role) {
            return res.status(400).json({ error: "All the fields are required!!!" })
        }

        //hashing the password
        const hashedPassword = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users (username, fullname, email, password, role)
             VALUES($1, $2, $3, $4, $5)
             RETURNING *`,
            [username, fullname, email, hashedPassword, role]
        )

        return res.status(201).json({
            message: "User was added successfully!!",
            result: result.rows[0]
        })
    } catch (error) {
        return res.status(500).json({ error: `An error occured ${error.message}` })
    }
}

//update a user
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params
        const { newUsername, newFullname, newEmail, newPassword, newRole } = req.body

        //check if the user exists
        const userresult = await pool.query(`SELECT * FROM users WHERE userid = $1`, [id])

        if (userresult.rows.length === 0) {
            return res.status(404).json({ error: "User not found" })
        }

        const user = userresult.rows[0]

        const updatedUser = {
            username: newUsername ? newUsername : user.username,
            fullname: newFullname ? newFullname : user.fullname,
            email: newEmail ? newEmail : user.email,
            //hash a new password; keep the existing hash otherwise
            password: newPassword ? await bcrypt.hash(newPassword, 12) : user.password,
            role: newRole ? newRole : user.role
        }

        //update the user
        const updateresult = await pool.query(
            `UPDATE users SET username = $1,
             fullname = $2,
             email = $3,
             password = $4,
             role = $5
             WHERE userid = $6
             RETURNING *`,
            [
                updatedUser.username,
                updatedUser.fullname,
                updatedUser.email,
                updatedUser.password,
                updatedUser.role,
                id
            ]
        )

        return res.json(updateresult.rows[0])
    } catch (error) {
        return res.status(500).json({ error: `An error occured ${error.message}` })
    }
}

//delete a user
export const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id

        //check if the user exists
        const userResult = await pool.query(`SELECT * FROM users WHERE userid = $1`, [userId])

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: "user not found" })
        }

        const result = await pool.query(
            `DELETE FROM users WHERE userid = $1 RETURNING *`, [userId]
        )

        return res.json({
            message: "User deleted Successfully",
            user: result.rows[0]
        })
    } catch (error) {
        return res.status(500).json({ error: `An error occured ${error.message}` })
    }
}