
import { addCategoryService, getAllCategoriesService } from "../Services/categoryService.js";

//add category 

export const addCategory = async (req, res) => {

    try {
        const result = await addCategoryService(req.body)

        return res.status(201).json({ "message": "category created successfully", "category": result })
    } catch (error) {
        console.log(error)
        return res.status(400).json({ "message": "error occured!", "errro": error })
    }
}

//get all categories
export const getAllCategories = async (req, res) => {
    try {
        const categories = await getAllCategoriesService()
        return res.status(200).json(categories)

    } catch (error) {
        console.log(error)
        res.status(400).json({ "message": "An error occured!", "error": error })
    }

}
//get one category
export const getOneCategory = (req, res) => {
    //category id from the params
    const { id } = req.params;
    const category = categories.find((c) => c.id === Number(id));

    if (!category) {
        return res.status(404).json({ error: "Category not found!" })
    }

    return res.status(200).json(category)

}

//get one category and products 
export const getOneCategoryAndProducts = (req, res) => {
    //category id from the params
    const { id } = req.params;
    const category = categories.find((c) => c.id === Number(id));

    if (!category) {
        return res.status(404).json({ error: "Category not found!" })
    }

    //get the products under that category
    const categoryProducts = products.filter((product) => product.category === category.category_name)

    //category + products
    const categoryProductsObject = {
        category,
        categoryProducts
    }

    return res.status(200).json({ categoryProductsObject })

}