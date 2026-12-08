import database from "../Db/database.js";
const orders = database.orders
const users = database.users
const products = database.products
const orderItems = database.order_items

//get all the orders + order items + customer who placed the order
export const getAllOrders = (req, res) => {

    const allOrders = orders.map((order) => {
        //customer who placed the order
        const customer = users.find((u) => u.id === order.user_id)
        console.log(customer)
        const items = orderItems.filter((item) => item.order_id === order.id).map((item) => {
            const product = products.find((p) => p.id === item.product_id)

            return {
                ...item,
                product
            }
        })

        return {
            ...order,
            customer,
            items
        }

    })

    return res.json({
        "count": allOrders.length,
        "orders": allOrders
    })
}

//get all orders from a specific customer + the items
export const customerOrders = (req, res) => {
    //customer id
    const { id } = req.params
    const customerOrdersOnly = orders.filter((o) => o.user_id === Number(id))
    const allCustomerOrders = customerOrdersOnly.map((order) => {
        //customer who placed the order
        const customer = users.find((u) => u.id === order.user_id)
        console.log(customer)
        const items = orderItems.filter((item) => item.order_id === order.id).map((item) => {
            const product = products.find((p) => p.id === item.product_id)

            return {
                ...item,
                product
            }
        })

        return {
            ...order,
            customer,
            items
        }

    })

    return res.json({
        "count": allCustomerOrders.length,
        "orders": allCustomerOrders
    })

}

//get a single order + items + customer
export const getOneOrder = (req, res) => {
    //order id from the params
    const { id } = req.params
    const order = orders.find((o) => o.id === Number(id))
    const customer = users.find((u) => u.id === order.user_id)
    const items = orderItems.filter((item) => item.order_id === order.id).map((item) => {
        const product = products.find((p) => p.id === item.product_id)

        return {
            ...item,
            product
        }
    })

    return res.json({
        ...order,
        customer,
        items
    })

}

//Create order
/**Postman request body
 * {
    "user_id": 4,
    "order_items": [
        {
            "product_id": 1,
            "quantity": 1
        },
        {
            "product_id": 2,
            "quantity": 1
        }
      ]
    }
 */
export const createOrder = (req, res) => {
    //get order details from the request body
    const { user_id, order_items } = req.body

    //check if customer exists
    const customer = users.find((u) => u.id === Number(user_id))
    if (!customer) {
        return res.status(404).json({ error: "customer not found!!" })
    }
    //validate that order Items is an array and if it's empty
    if (!Array.isArray(order_items) && order_items.length === 0) {
        return res.status(400).json({ error: "Order must have at least one item" })
    }
    //Prepare the order and calculate the total amount
    let total_amount = 0;

    const newOrderItems = [];
    for (const item of order_items) {
        //check if the product exists
        const product = products.find((p) => p.id === item.product_id)
        if (!product) {
            return res.status(404).json({ "error": `product with id of ${item.id} does not exist` })
        }


        //check if the item quantity is integer or less than 0
        if (Number.isInteger(item.quantity) && item.quantity < 0) {
            return res.status(400).json({ "error": "Quantity must be a positive integer" })
        }

        //check if there is enough stock
        if (product.stock < item.quantity) {
            return res.status(400).json({ "error": `Insuffient stock for ${product_name}` })
        }

        //calculate the totals using the product price
        total_amount += product.price * item.quantity

        newOrderItems.push({
            id: orderItems.length + newOrderItems.length + 1,
            product_id: product.id,
            quantity: item.quantity,
            unit_price: product.price
        }

        )

    }

    //// Generate the new order ID: highest existing ID + 1, or 1 if there are no orders yet
    const order_id = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1



    const newOrder = {
        id: order_id,
        user_id: Number(user_id),
        total_amount,
        status: "Pending",
        created_at: new Date().toISOString()
    }

    //save the newOrder
    orders.push(newOrder)

    //add the order items
    newOrderItems.forEach((item) => {
        orderItems.push(
            ...item,
            order_id
        )
    })

    return res.json({
        "success": true,
        "message": "order was created successfully",
        "order": {
            ...newOrder,
            customer,
            items: newOrderItems.map((item) => ({
                ...item,
                product: products.find((p) => p.id === item.product_id)
            }))
        }
    })
}

/**
 * 
 * req body to pass in postman
 * {
    "status": "processing"
   }
 */
//update order status
export const orderStatus = (req, res) => {
    const { orderid } = req.params
    const { status } = req.body

    //check if the order exists
    const order = orders.find((o) => o.id === Number(orderid))

    if (!order) {
        return res.status(404).json({ "error": `Order with id${orderid} does not exists` });
    }

    //validate status
    const validStatus = ["pending", "processing", "completed", "cancelled"]

    if (!validStatus.includes(status)) {
        return res.status(400).json({ "error": "invalid order status!!" })
    }

    order.status = status;

    return res.status(201).json({
        "message": "Order was updated successfully",
        order
    })

}



//delete order method
export const deleteOrder = (req, res) => {
    const { id } = req.params

    //find the orderIndex
    const orderIndex = orders.findIndex((o) => o.id === Number(id)) //return order index

    //check if order exists
    if (orderIndex === -1) {
        return res.status(404).json({
            error: `Order with ID ${id} does not exist`
        });
    }

    const deletedOrder = orders.splice(orderIndex, 1)

    //delete associated order items
    const remainingItems = orderItems.filter(
        (item) => item.order_id !== Number(id)
    )

    //update the order items array
    

    return res.status(200).json({ "message": "Order was deleted successfully" })
}


