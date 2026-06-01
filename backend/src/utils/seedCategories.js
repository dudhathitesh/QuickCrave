const Category = require('../models/Category');

const seedCategories = async () => {
    try {
        const count = await Category.countDocuments();
        if (count === 0) {
            const defaultCategories = [
                { name: 'Cake', description: 'Soft fluffy cake layered with rich cream, sweetness, and delightful flavors.' },
                { name: 'Noodles', description: 'Stir-fried noodles with crunchy vegetables, savory sauces, and aromatic spices.' },
                { name: 'Pasta', description: 'Creamy Italian pasta tossed with herbs, vegetables, and rich flavorful sauce.' },
                { name: 'Pure Veg. Dish', description: 'Delicious pure vegetarian dish prepared with fresh spices and seasonal vegetables.' },
                { name: 'Rolls', description: 'Soft rolls filled with spicy vegetables, sauces, and crispy textures.' },
                { name: 'Salad', description: 'Fresh healthy salad made with crisp vegetables, herbs, and light dressing.' },
                { name: 'Sandwich', description: 'Fresh grilled sandwich stuffed with vegetables, cheese, and flavorful sauces.' }
            ];

            await Category.insertMany(defaultCategories);
            console.log('✅ Default categories seeded successfully!');
        }
    } catch (error) {
        console.error('❌ Error seeding categories:', error);
    }
};

module.exports = seedCategories;
