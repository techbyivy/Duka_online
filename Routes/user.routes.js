import express from 'express';
import { getAllUsers, getUserProfile, getUsersByRole, addUser, updateUser, deleteUser} from '../controllers/usercontroller.js';
const route= express.Router();

//create the endpoints
route.get("/all-users", getAllUsers)
route.get("/role/:role", getUsersByRole)
route.get("/:id", getUserProfile)
route.post("/add-user", addUser)
route.put("/update/:id", updateUser)
route.delete("/delete/:id", deleteUser)


export default route