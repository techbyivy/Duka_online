import database from "../Db/database.js"


const products= database.products






// //Product validation (partial = true for updates, where fields are optional)
// const validateProduct = ({ product_name, price, category }, partial = false) => {
//     if (!partial || product_name !== undefined) {
//         if (typeof product_name !== "string" || !product_name.trim())
//             return "product_name must be a non-empty string"
//     }
//     if (!partial || price !== undefined) {
//         if (typeof price !== "number" || !Number.isFinite(price) || price <= 0)
//             return "price must be a positive number"
//     }
//     if (!partial || category !== undefined) {
//         if (typeof category !== "string" || !category.trim())
//             return "category must be a non-empty string"
//     }
//     return null
// }

//returns all the products
export const getAllproducts = (req, res) => {
    return res.json(products)
}

//get one product by id
export const getOneproduct = (req, res) => {
    const product = products.find((p) => p.id === req.productId)
    if (!product) {
        return res.status(404).json({ error: "product not found" })
    }
    return res.json(product)
}

//filtered products by category
export const filterProductsByCategory = (req, res) => {
    const { category } = req.query

    if (category === undefined) {
        return res.json(products)
    }
    if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({ error: "category must be a non-empty string" })
    }

    const filteredproducts = products.filter(
        (p) => p.category.toLowerCase() === category.trim().toLowerCase()
    )
    if (filteredproducts.length === 0) {
        return res.status(404).json({ error: "category not found" })
    }
    return res.json(filteredproducts)
}

//CRUD
//adding a product
export const addproduct = (req, res) => {
    const body = req.body ?? {}
    // const error = validateProduct(body)
    // if (error) return res.status(400).json({ error })

    const { product_name, price, category } = body
    const newproduct = {
        id: Math.max(0, ...products.map((p) => p.id)) + 1,
        product_name: product_name.trim(),
        price,
        category: category.trim(),
    }

    products.push(newproduct)
    return res.status(201).json(products)
}

//updating a product
export const updateproduct = (req, res) => {
    const product = products.find((p) => p.id === req.productId)
    if (!product) return res.status(404).json({ error: "product not found" })

    const body = req.body ?? {}
    const { product_name, price, category } = body

    if (product_name === undefined && price === undefined && category === undefined) {
        return res.status(400).json({ error: "provide at least one of product_name, price, category" })
    }

    // const error = validateProduct(body, true)
    // if (error) return res.status(400).json({ error })

    if (product_name !== undefined) product.product_name = product_name.trim()
    if (price !== undefined) product.price = price
    if (category !== undefined) product.category = category.trim()

    return res.json(products)
}

//deleting a product
export const deleteproduct = (req, res) => {
    const productIndex = products.findIndex((p) => p.id === req.productId)

    if (productIndex === -1) {
        return res.status(404).json({ error: "product not found" })
    }

    const [deletedProduct] = products.splice(productIndex, 1)

    return res.status(200).json({
        message: "Product deleted successfully",
        product: deletedProduct,
    })
}