const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    orderItems: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        price: {
            type: Number,
            required: true
        }
    }],
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    shippingAddress: {
        mobile: {
            type: String,
            required: true,
            match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit mobile number']
        },
        firstName: String,
        lastName: String,
        pincode: {
            type: String,
            required: true,
            match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit pincode']
        },
        addressLine1: String,
        addressLine2: String,
        city: String,
        state: String,
        email: String,
        addressType: String
    },
    paymentMethod: {
        type: String,
        required: true,
        default: 'UPI'
    },
    paymentId: {
        type: String
    },
    deliveryCode: {
        type: String,
        required: true
    },
    deliveryAgent: {
        id: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryAgent' },
        name: String,
        assignedAt: Date
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
