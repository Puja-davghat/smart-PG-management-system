const User = require('../models/User');

const seedUsers = async () => {
  try {
    // Seed Admin (PG Owner)
    let admin = await User.findOne({ email: 'admin@smartpg.com' });
    if (!admin) {
      admin = await User.create({
        name: 'PG Admin Owner',
        email: 'admin@smartpg.com',
        password: 'Admin@123',
        role: 'admin',
        isActive: true,
      });
      console.log('✅ Admin user seeded: admin@smartpg.com / Admin@123');
    }

    // Seed Laundry Admin
    let laundryAdmin = await User.findOne({ email: 'laundry@smartpg.com' });
    if (!laundryAdmin) {
      laundryAdmin = await User.create({
        name: 'Laundry Desk Admin',
        email: 'laundry@smartpg.com',
        password: 'Laundry@123',
        role: 'laundryAdmin',
        isActive: true,
      });
      console.log('✅ Laundry Admin user seeded: laundry@smartpg.com / Laundry@123');
    }
  } catch (err) {
    console.error('❌ Failed to seed default users:', err.message);
  }
};

module.exports = seedUsers;
