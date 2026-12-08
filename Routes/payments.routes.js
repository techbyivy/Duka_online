import express from "express";
import {
    getAllPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    paymentHistory,
} from '../controllers/paymentscontroller.js';

const route = express.Router()

route.get("/all", getAllPayments)
route.get("/history/:userid", paymentHistory)
route.get("/:id", getPaymentById)
route.post("/add", createPayment)
route.put("/update/:id", updatePayment)

export default route