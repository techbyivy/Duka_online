import database from '../Db/database.js'
const reviews = database.reviews
const products= database.products
const users= database.users
const orders= database.orders
const orderItems= database.order_items

//get all reviews
export const getAllReviews= (req, res) => {
    return res.json (reviews)
}

//get one review
export const getReviewById = (req, res) => {
    const review = reviews.find((r) => r.id === Number(req.params.id))
    if (!review) {
        return res.status(404).json({error:"Review not found"})
    }
    return res.json(review)
}

//get reviews for one product with average rating
export const getProductReviews = (req, res) => {
    const productId = Number(req.params.productId)
    const product = products.find((p) => p.id === productId)
    if (!product) {
        return res.status(404).json({ error: "product not found" })
    }

    const productReviews = reviews.filter((r) => r.product_id === productId)
    const average = productReviews.length
        ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
        : null

    return res.json({
        product: product.product_name,
        total_reviews: productReviews.length,
        average_rating: average,
        reviews: productReviews
    })
}

//add a review
export const addReview = (req, res) => {
    const { product_id, user_id, rating, comment } = req.body ?? {}

    if (product_id === undefined || user_id === undefined || rating === undefined) {
        return res.status(400).json({ error: "product_id, user_id and rating are required" })
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "rating must be a whole number from 1 to 5" })
    }
    if (!products.find((p) => p.id === Number(product_id))) {
        return res.status(404).json({ error: "product not found" })
    }
    if (!users.find((u) => u.id === Number(user_id))) {
        return res.status(404).json({ error: "user not found" })
    }

const userOrderIds = orders
    .filter((o) => o.user_id === Number(user_id))
    .map((o) => o.id)

const hasPurchased = orderItems.some(
    (item) => userOrderIds.includes(item.order_id) && item.product_id === Number(product_id)
)
if (!hasPurchased) {
    return res.status(403).json({ error: "only users who bought this product can review it" })
}

    const alreadyReviewed = reviews.some(
        (r) => r.product_id === Number(product_id) && r.user_id === Number(user_id)
    )
    if (alreadyReviewed) {
        return res.status(409).json({ error: "this user has already reviewed this product" })
    }

    const newReview = {
        id: Math.max(0, ...reviews.map((r) => r.id)) + 1,
        product_id: Number(product_id),
        user_id: Number(user_id),
        rating,
        comment: comment ?? "",
        created_at: new Date().toISOString()
    }

    reviews.push(newReview)

    return res.status(201).json({ message: "review added successfully", review: newReview })
}

//update a review
export const updateReview = (req, res) => {
    const review = reviews.find((r) => r.id === Number(req.params.id))
    if (!review) {
        return res.status(404).json({ error: "review not found" })
    }

    const { rating, comment } = req.body ?? {}
    if (rating === undefined && comment === undefined) {
        return res.status(400).json({ error: "provide rating or comment to update" })
    }
    if (rating !== undefined) {
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({ error: "rating must be a whole number from 1 to 5" })
        }
        review.rating = rating
    }
    if (comment !== undefined) review.comment = comment

    return res.json({ message: "review updated successfully", review })
}

//delete a review
export const deleteReview = (req, res) => {
    const index = reviews.findIndex((r) => r.id === Number(req.params.id))
    if (index === -1) {
        return res.status(404).json({ error: "review not found" })
    }

    const [deleted] = reviews.splice(index, 1)
    return res.json({ message: "review deleted successfully", review: deleted })
}