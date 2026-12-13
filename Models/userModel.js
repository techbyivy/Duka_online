import pool from "../Db/db.js"

//get all users
export const getAllUsersModel = async () => {
    const result = await pool.query(`SELECT * FROM users`);
    return result.rows
}

//get user profile
export const getUserProfileModel = async (id) => {
    const result = await pool.query(`SELECT * FROM users WHERE userid = $1`, [id])
    if (result.rows.length === 0) {
        throw new Error("User not found!!")
    }

    return result.rows[0]
}

//get user by role
export const getUsersByRoleModel = async (role) => {
    const result = await pool.query(`SELECT * FROM users WHERE role = $1`, [role])

    if (result.rows.length === 0) {
        throw new Error(`users with ${role} does not exist`)
    }

    result.rows
}

//insert user into the users table
export const addUserModel = async (username, fullname, email, passwordhash, role) => {
    const result = await pool.query(
        `INSERT INTO users (username, fullname, email, password , role)
        VALUES($1, $2, $3, $4, $5)
        RETURNING *`, [username, fullname, email, passwordhash, role]
    )

    return result.rows[0]
}

//updating a user
export const updateUserModel = async (updatedUser) => {
    const updateresult = await pool.query(
        `UPDATE users SET username = $1, 
         fullname = $2, 
         email = $3, 
         password = $4,
         role = $5
         RETURNING *`,
        [
            updatedUser.username,
            updatedUser.fullname,
            updatedUser.email,
            updatedUser.password,
            updatedUser.role
        ]
    )

    return updateresult.rows[0];
}

//delet user model

export const deleteUserModel = async (userId) => {
    const result = pool.query(
        `DELETE FROM users WHERE userid = $1 RETURNING *`, [userId]
    )

    return result.rows[0]
}