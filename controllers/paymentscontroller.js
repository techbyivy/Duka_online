import database from "../Db/database.js"
const payments = database.payments
const orders = database.orders
const users = database.users

//getting all the payments
export const getAllPayments = (req, res) => {
    return res.json(payments)
}

//getting a single payment
export const getPaymentById = (req, res) => {
    //get the payment id
    const { id } = req.params
    const payment = payments.find((p) => p.id === Number(id))

    //check if the payment was found
    if (!payment) {
        return res.status(404).json({ error: "payment not found" })
    }

    return res.status(200).json(payment)
}

//creating payment
export const createPayment = (req, res) => {
    //id, order_id, amount, payment_method, transaction_reference, status, paid_at
    const { order_id, amount, payment_method, transaction_reference, status } = req.body ?? {}

    if (order_id === undefined || amount === undefined || !payment_method) {
        return res.status(400).json({ error: "order_id, amount and payment_method are required" })
    }
    if (!orders.find((o) => o.id === Number(order_id))) {
        return res.status(404).json({ error: "order not found" })
    }

    const alreadyPaid = payments.some(
    (p) => p.order_id === Number(order_id) && p.status === "completed"
)
if (alreadyPaid) {
    return res.status(409).json({ error: "This order has already been paid" })
}
    const finalStatus = status ?? "pending"

    const newPayment = {
        id: Math.max(0, ...payments.map((p) => p.id)) + 1,
        order_id: Number(order_id),
        amount,
        payment_method,
        transaction_reference: transaction_reference ?? null,
        status: finalStatus,
        paid_at: finalStatus === "completed" ? new Date().toISOString() : null
    }

    //adding the new payment to the array
    payments.push(newPayment)

    return res.status(201).json({
        message: "payment added successfully",
        payments
    })
}

//updating payment
export const updatePayment = (req, res) => {
    //payment id and status
    const { id } = req.params
    const { status } = req.body ?? {}

    //get the payment
    const payment = payments.find((p) => p.id === Number(id))
    if (!payment) {
        return res.status(404).json({ error: "payment not found" })
    }
    if (!["pending", "completed", "failed"].includes(status)) {
        return res.status(400).json({ error: "status must be pending, completed or failed" })
    }

    //updating the status
    payment.status = status
    payment.paid_at = status === "completed" ? new Date().toISOString() : null

    return res.status(200).json({
        message: "Update was successful!!",
        payment
    })
}

//get user payment history
export const paymentHistory = (req, res) => {
    //user id
    const userId = Number(req.params.userid)
    const user = users.find((u) => u.id === userId)
    if (!user) {
        return res.status(404).json({ error: "user not found" })
    }

    const userOrderIds = orders.filter((o) => o.user_id === userId).map((o) => o.id)
    const history = payments.filter((p) => userOrderIds.includes(p.order_id))

    return res.json({ user, paymentHistory: history })
}