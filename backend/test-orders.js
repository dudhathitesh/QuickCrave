const mongoose = require('mongoose');
const Order = require('./src/models/Order');
const Product = require('./src/models/Product');
const User = require('./src/models/User');
const { MONGO_URI } = require('./src/config/env');

async function checkDatabase() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Check users
        const users = await User.find({});
        console.log(`Found ${users.length} users`);
        users.forEach(user => {
            console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
        });

        // Check products
        const products = await Product.find({});
        console.log(`\nFound ${products.length} products`);
        products.slice(0, 3).forEach(product => {
            console.log(`- ${product.name} - ₹${product.price}`);
        });

        // Check orders
        const orders = await Order.find({}).populate('user', 'name email').populate('orderItems.product', 'name');
        console.log(`\nFound ${orders.length} orders`);
        orders.forEach(order => {
            console.log(`- Order ${order._id} - ${order.user?.name || 'Unknown'} - ${order.status} - ₹${order.totalAmount}`);
        });

        if (orders.length === 0) {
            console.log('\nNo orders found. Creating a test order...');
            
            // Find a user and product
            const testUser = users.find(u => u.role === 'user') || users[0];
            const testProduct = products[0];
            
            if (testUser && testProduct) {
                const testOrder = new Order({
                    user: testUser._id,
                    orderItems: [{
                        product: testProduct._id,
                        quantity: 1,
                        price: testProduct.price
                    }],
                    totalAmount: testProduct.price,
                    status: 'pending',
                    shippingAddress: {
                        mobile: '1234567890',
                        firstName: 'Test',
                        lastName: 'User',
                        pincode: '123456',
                        addressLine1: 'Test Address',
                        city: 'Test City',
                        state: 'Test State',
                        email: testUser.email
                    },
                    paymentMethod: 'UPI',
                    deliveryCode: '1234'
                });

                await testOrder.save();
                console.log('Test order created successfully!');
            } else {
                console.log('Cannot create test order - no users or products found');
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

checkDatabase();
