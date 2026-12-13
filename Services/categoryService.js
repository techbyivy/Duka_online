import { addCategoryModel, getAllCategoriesModel } from "../Models/categoryModel.js";


export const addCategoryService = async (category) => {
    const { name, desc, isMain, mainId } = category;

    const newCategory = {
        name,
        desc,
        isMain,
        mainId
    }

    //add the category
    const result = await addCategoryModel(newCategory)

    return result
}

export const getAllCategoriesService = async () => {
    const categories = await getAllCategoriesModel();
    if(categories.length === 0){
        throw new Error("No categories found!!")
    }

    return categories;
}