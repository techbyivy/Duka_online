import express from 'express'
import {
    getAllproducts,
    getOneproduct,
    filterProductsByCategory,
    addproduct,
    updateproduct,
    deleteproduct,
} from '../controllers/productController.js'

const route = express.Router()

//id validation (app.param in index.js doesn't reach routes inside a router)
route.param("id", (req, res, next, value) => {
    const id = Number(value)
    // if (!Number.isInteger(id) || id <= 0) {
    //     return res.status(400).json({ error: "id must be a positive integer" })
    // }
    req.productId = id
    next()
})

route.get("/all-products", getAllproducts)
route.get("/", filterProductsByCategory)
route.get("/:id", getOneproduct)
route.post("/add", addproduct)
route.put("/update/:id", updateproduct)
route.delete("/delete/:id", deleteproduct)

export default route