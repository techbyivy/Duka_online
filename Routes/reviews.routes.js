import express from 'express'
import { getAllReviews, getReviewById, getProductReviews, 
    addReview, updateReview, deleteReview
} from '../controllers/reviewscontroller.js'

const route= express.Router()


route.get("/all", getAllReviews)
route.get("/product/:productId", getProductReviews)
route.get("/:id", getReviewById)
route.post("/add", addReview)
route.put("/update/:id", updateReview)
route.delete("/delete/:id", deleteReview)

export default route