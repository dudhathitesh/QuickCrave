const Product = require('../models/Product');
const Review = require('../models/Review');

// @desc    Fetch all products with pagination and search
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || '';
        const minPrice = parseFloat(req.query.minPrice);
        const maxPrice = parseFloat(req.query.maxPrice);

        const query = {
            isActive: true,
            $or: [
                { name: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ]
        };

        // Add price filters if provided
        if (!isNaN(minPrice) || !isNaN(maxPrice)) {
            query.price = {};
            if (!isNaN(minPrice)) query.price.$gte = minPrice;
            if (!isNaN(maxPrice)) query.price.$lte = maxPrice;
        }

        const products = await Product.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Product.countDocuments(query);

        res.json({
            products,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Fetch featured products (limit to 3)
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res) => {
    try {
        const products = await Product.find({ isActive: true, isFeatured: true })
            .sort({ updatedAt: -1 })
            .limit(3);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res) => {
    try {
        let imageUrl = req.body.imageUrl;

        if (req.file) {
            // Store path as /upload/Category/filename.ext
            imageUrl = `/${req.file.path.replace(/\\/g, '/')}`;
        }

        const product = new Product({
            name: req.body.name,
            price: req.body.price,
            description: req.body.description,
            category: req.body.category,
            imageUrl: imageUrl,
            stock: req.body.stock,
            originalPrice: req.body.originalPrice || 0,
            isFeatured: req.body.isFeatured || false
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
    try {
        const { name, price, originalPrice, description, category, imageUrl, stock, isFeatured } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            let finalImageUrl = imageUrl || product.imageUrl;

            // Strip server URL if present in imageUrl (e.g. from frontend)
            if (typeof finalImageUrl === 'string' && finalImageUrl.includes('http://localhost:8000')) {
                finalImageUrl = finalImageUrl.replace('http://localhost:8000', '');
            }

            if (req.file) {
                finalImageUrl = `/${req.file.path.replace(/\\/g, '/')}`;
            }

            product.name = name || product.name;
            product.price = price !== undefined ? price : product.price;
            product.originalPrice = originalPrice !== undefined ? originalPrice : product.originalPrice;
            product.description = description || product.description;
            product.category = category || product.category;
            product.imageUrl = finalImageUrl;
            product.stock = stock !== undefined ? stock : product.stock;
            product.isFeatured = isFeatured !== undefined ? isFeatured : product.isFeatured;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a product (soft delete)
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            product.isActive = false; // Soft delete
            await product.save();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
exports.createProductReview = async (req, res) => {
    try {
        const { rating, comment, title } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {


            const review = {
                name: req.user.name,
                rating: Number(rating),
                title,
                comment,
                user: req.user._id
            };

            // 1. Create separate Review record
            const newReview = new Review({
                ...review,
                product: product._id
            });
            await newReview.save();

            // 2. Add to Product embedded reviews (for backward compatibility / quick access)
            product.reviews.push(review);
            product.numReviews = product.reviews.length;
            product.rating =
                product.reviews.reduce((acc, item) => item.rating + acc, 0) /
                product.reviews.length;

            await product.save();
            res.status(201).json({ message: 'Review added' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
