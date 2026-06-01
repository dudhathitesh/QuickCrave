const mongoose = require('mongoose');
const User = require('./src/models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/bakery-bliss')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

const updateAdminEmail = async () => {
  try {
    // Update existing admin email
    const result = await User.updateOne(
      { email: 'admin@bakery.com' },
      { 
        $set: { 
          email: 'adminbakery@gmail.com'
        }
      }
    );
    
    if (result.modifiedCount > 0) {
      console.log('Admin email updated successfully!');
      console.log('New Email: adminbakery@gmail.com');
      console.log('Password: admin123');
      console.log('Role: admin');
    } else {
      console.log('Admin user not found or email already updated');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error updating admin email:', error);
    process.exit(1);
  }
};

updateAdminEmail();
