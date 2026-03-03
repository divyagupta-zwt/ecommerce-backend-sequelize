'use strict';

const {Category}= require('../models');
const ApiError= require('../utils/ApiError');
const ApiResponse= require('../utils/ApiResponse');
const {asyncHandler}= require('../utils/helpers');

const getCategories= asyncHandler(async(req, res)=>{
    const categories= await Category.scope('active').findAll({
        where: {parent_id: null},
        include: [
            {model: Category,
                as: 'subcategories',
                where: {is_active: true},
                required: false,
                include: [
                    {model: Category,
                        as: 'subcategories',
                        where: {is_active: true},
                        required: false
                    }
                ]
            }
        ],
        order: [
            ['sort_order', 'ASC'],
            ['name', 'ASC'],
            [{model: Category, as: 'subcategories'}, 'sort_order', 'ASC']
        ]
    });

    ApiResponse.success(res, categories);
});

const getCategory= asyncHandler(async(req, res)=>{
    const category= await Category.findByPk(req.params.id, {
        include: [
            {model: Category, as: 'subcategories'},
            {model: Category, as: 'parent', attributes: ['id', 'name', 'slug']}
        ]
    });

    if(!category){
        throw ApiError.notFound('Category not found');
    }

    ApiResponse.success(res, category);
});

const createCategory= asyncHandler(async(req, res)=>{
    const {name, description, image, parentId, sortOrder, isActive}= req.body;
    
    if(parentId){
        const parent= await Category.findByPk(parentId);
        if(!parent) throw ApiError.badRequest('Parent Category not found');
    }

    const category= await Category.create({name, description, image, parentId, sortOrder, isActive});

    ApiResponse.created(res, category, 'Category created successfully!');
});

const updateCategory= asyncHandler(async(req, res)=>{
    const category= await Category.findByPk(req.params.id);

    if(!category) throw ApiError.notFound('Category not found');

    if(req.body.parentId=== category.id){
        throw ApiError.badRequest('Category cannot be its own parent');
    }

    await category.update(req.body);
    ApiResponse.success(res, category, 'Category updated successfully!');
});

const deleteCategory= asyncHandler(async(req, res)=>{
    const category= await Category.findByPk(req.params.id);
    if(!category) throw ApiError.notFound('Category not found');

    await category.destroy();
    ApiResponse.success(res, category, 'Category deleted successfully!');
});

module.exports= {getCategories, getCategory, createCategory, updateCategory, deleteCategory};