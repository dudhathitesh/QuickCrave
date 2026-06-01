const DeliveryAgent = require('../models/DeliveryAgent');
const Order = require('../models/Order');
const mongoose = require('mongoose');
const { sendOrderAcceptedEmail } = require('../utils/mailer');

// @desc    Signup for delivery agent
exports.signup = async (req, res, next) => {
    try {
        const { name, email, password, mobile } = req.body;
        const exists = await DeliveryAgent.findOne({ email });
        if (exists) return res.status(400).json({ message: 'Agent already exists' });

        const agentId = 'AGT' + Math.floor(1000 + Math.random() * 9000);
        const agent = await DeliveryAgent.create({ name, email, password, mobile, agentId });
        res.status(201).json({ message: 'Signup successful', agent: { agentId: agent.agentId, name: agent.name } });
    } catch (error) {
        next(error);
    }
};

// @desc    Login for delivery agent
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const agent = await DeliveryAgent.findOne({ email });
        if (agent && (await agent.comparePassword(password))) {
            // Update lastLogin without triggering pre-save hook
            await DeliveryAgent.findByIdAndUpdate(agent._id, { lastLogin: new Date() });
            res.json({
                agent: {
                    agentId: agent.agentId,
                    _id: agent._id,
                    name: agent.name,
                    email: agent.email,
                    lastLogin: new Date()
                }
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get available orders (not assigned)
exports.getAvailableOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({
            status: { $in: ['pending', 'processing'] },
            'deliveryAgent.id': { $exists: false }
        }).populate('user', 'name');
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Get agent's assigned orders
exports.getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ 'deliveryAgent.id': req.params.id })
            .populate('user', 'name')
            .populate('orderItems.product');
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders (for dashboard context)
exports.getAllOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({}).populate('user', 'name');
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Accept an order
exports.acceptOrder = async (req, res, next) => {
    try {
        const { agentId, agentName } = req.body;
        console.log(`[Delivery] Agent ${agentName} (${agentId}) attempting to accept order ${req.params.id}`);

        const order = await Order.findById(req.params.id).populate('user', 'name email');
        if (order) {
            if (order.deliveryAgent && order.deliveryAgent.id) {
                return res.status(409).json({ message: 'Order already assigned to a delivery partner' });
            }
            // Ensure deliveryCode exists (fallback for legacy orders)
            if (!order.deliveryCode) {
                console.log(`[Delivery] Order ${order._id} missing deliveryCode. Generating fallback...`);
                order.deliveryCode = Math.floor(1000 + Math.random() * 9000).toString();
            }

            order.deliveryAgent = {
                id: new mongoose.Types.ObjectId(agentId),
                name: agentName,
                assignedAt: new Date()
            };
            order.status = 'processing';

            console.log('[Delivery] Saving order...');
            await order.save();
            try {
                await sendOrderAcceptedEmail(order, { id: agentId, name: agentName });
            } catch (_) {}
            res.json({ message: 'Order accepted' });
        } else {
            console.log(`[Delivery] Order ${req.params.id} not found`);
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('[Delivery] ERROR in acceptOrder:', error.message);
        next(error);
    }
};

// @desc    Update order status
exports.updateStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // If status is shipped, emit a socket event to the order room
        const io = req.app.get('io');
        if (status === 'shipped') {
            io.to(`order-${order._id}`).emit('status-shipped', order);
        } else if (status === 'delivered') {
            io.to(`order-${order._id}`).emit('status-delivered', order);
        }

        res.json({ message: `Order status updated to ${status}`, order });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify delivery with code
exports.verifyDelivery = async (req, res, next) => {
    try {
        const { code } = req.body;
        const order = await Order.findById(req.params.id);
        if (order) {
            if (order.deliveryCode === code) {
                order.status = 'delivered';
                await order.save();
                
                // Emit socket event
                const io = req.app.get('io');
                io.to(`order-${order._id}`).emit('status-delivered', order);
                
                res.json({ message: 'Success! Order delivered' });
            } else {
                res.status(400).json({ message: 'Invalid Verification Code' });
            }
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        next(error);
    }
};
// @desc    Get all delivery agents with stats
exports.getDeliveryAgents = async (req, res) => {
    try {
        const agents = await DeliveryAgent.find({}).select('-password');

        // Enhance with stats
        const agentsWithStats = await Promise.all(agents.map(async (agent) => {
            const orders = await Order.find({
                'deliveryAgent.id': agent._id,
                status: 'delivered'
            });

            const totalDeliveries = orders.length;
            const totalItems = orders.reduce((sum, order) => sum + order.orderItems.length, 0);

            return {
                ...agent._doc,
                totalDeliveries,
                totalItems
            };
        }));

        res.json(agentsWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
