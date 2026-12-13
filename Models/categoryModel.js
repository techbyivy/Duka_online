import pool from "../Db/db.js";

//add single category
export const addCategoryModel = async (categoryData) => {
    const result = await pool.query(`INSERT INTO categories (category_name, category_desc, is_main, main_category)
     VALUES ($1) RETURNING *`, [categoryData.name, categoryData.desc,
    categoryData?.isMain, categoryData?.mainId]);

    return result.rows[0]
}

//get all categories
export const getAllCategoriesModel = async () => {
    const result = await pool.query(`SELECT * FROM categories`);

    return result.rows
}