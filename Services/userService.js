import {
    getAllUsersModel,
    getUsersByRoleModel,
    getUserProfileModel,
    addUserModel,
    updateUserModel,
    deleteUserModel
} from "../models/userModel.js";
import bcrypt from "bcryptjs";

export const addUserService = async (userData) => {
    const { username, fullname, email, password, role } = userData;
    //field validation
    if (!username || !fullname || !email || !password || !role) {
        throw new Error("All fields are required!!")
    }
    //password hash
    const passwordhash = await bcrypt.hash(password, 12);

    //save the user in the database
    const result = await addUserModel(username, fullname, email, passwordhash, role)
    return result;
}

export const getAllUsersService = async () => {
    const users = await getAllUsersModel();
    if (users.length === 0) {
        return [];
    }

    return users;
}

export const getUserProfileService = async (userid) => {
    const userProfile = await getUserProfileModel(userid);

    //error handling
    if (!userProfile) {
        return "User Profile not found"
    }


    return userProfile;
}

export const getUsersByRoleService = async (role) => {
    const users = await getUsersByRoleModel(role)

    //error handling

    return users;
}

//update user service
export const updateUserService = async (userData) => {
    const { userid, newUsername, newFullname, newEmail, newPassword, newRole } = userData

    //check if the user exists
    const user = await getUserProfileModel(userid);

    if (!user) {
        throw new Error("User not found!")
    }

    const updatedUser = {
        username: newUsername ? newUsername : user.username,
        fullname: newFullname ? newFullname : user.fullname,
        email: newEmail ? newEmail : user.email,
        password: newPassword ? newPassword : user.password,
        role: newRole ? newRole : user.role
    }

    //update the user
    const result = await updateUserModel(updatedUser)


    return result;
}

//delete user service
export const deleteUserService = async (userid) => {
    //check if the user exists
    const user = await getUserProfileModel(userid)

    if (!user) {
        throw new Error("User not found!!")
    }
    const result = await deleteUserModel(userid)

    return result

}