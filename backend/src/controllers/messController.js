const Mess = require('../models/Mess');
const Notification = require('../models/Notification');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getMessMenu = async (req, res, next) => {
  try {
    let mess = await Mess.findOne();
    if (!mess) {
      mess = await Mess.create({
        weeklyMenu: {
          monday: { breakfast: 'Poha & Tea (₹40)', lunch: 'Roti, Dal, Rice, Paneer Thali (₹90)', snacks: 'Samosa & Tea (₹30)', dinner: 'Roti, Mixed Veg, Dal, Rice (₹80)' },
          tuesday: { breakfast: 'Idli Sambhar (₹50)', lunch: 'Roti, Rajma, Rice, Curd (₹90)', snacks: 'Biscuit & Tea (₹20)', dinner: 'Roti, Aloo Gobi, Dal, Rice (₹80)' },
          wednesday: { breakfast: 'Aloo Paratha (₹50)', lunch: 'Roti, Chana Masala, Rice (₹90)', snacks: 'Pakoda & Tea (₹30)', dinner: 'Special Paneer / Chicken (₹120)' },
          thursday: { breakfast: 'Upma & Coffee (₹40)', lunch: 'Roti, Kadi Pakoda, Rice (₹80)', snacks: 'Rusk & Tea (₹20)', dinner: 'Roti, Bhindi Masala, Dal (₹80)' },
          friday: { breakfast: 'Puri Bhaji (₹50)', lunch: 'Roti, Egg Curry / Paneer (₹100)', snacks: 'French Fries & Tea (₹40)', dinner: 'Roti, Dal Tadka, Jeera Rice (₹80)' },
          saturday: { breakfast: 'Uttapam (₹50)', lunch: 'Chole Bhature, Boondi Raita (₹100)', snacks: 'Mathri & Tea (₹20)', dinner: 'Roti, Veg Kolhapuri, Rice (₹90)' },
          sunday: { breakfast: 'Masala Dosa (₹60)', lunch: 'Special Veg / Chicken Biryani (₹130)', snacks: 'Cake & Tea (₹40)', dinner: 'Roti, Dal Makhani, Ice Cream (₹100)' },
        },
      });
    }

    return successResponse(res, { mess }, 'Mess menu fetched');
  } catch (err) {
    next(err);
  }
};

const updateMessMenu = async (req, res, next) => {
  try {
    const { weeklyMenu } = req.body;
    let mess = await Mess.findOneAndUpdate({}, { weeklyMenu }, { new: true, upsert: true });
    return successResponse(res, { mess }, 'Mess menu updated successfully');
  } catch (err) {
    next(err);
  }
};

const markAttendance = async (req, res, next) => {
  try {
    const { date, mealType, status } = req.body;
    let mess = await Mess.findOne();
    if (!mess) mess = await Mess.create({});

    mess.dailyAttendance = mess.dailyAttendance.filter(
      (a) => !(a.studentId.toString() === req.user._id.toString() && a.date === date && a.mealType === mealType)
    );

    mess.dailyAttendance.push({
      studentId: req.user._id,
      date,
      mealType,
      status: status || 'attending',
    });

    await mess.save();
    return successResponse(res, { attendance: mess.dailyAttendance }, 'Meal attendance marked');
  } catch (err) {
    next(err);
  }
};

const placeFoodOrder = async (req, res, next) => {
  try {
    const { items, totalAmount, deliveryOption } = req.body;
    let mess = await Mess.findOne();
    if (!mess) mess = await Mess.create({});

    const newOrder = {
      studentId: req.user._id,
      items: items || ['Today Special Thali'],
      totalAmount: totalAmount || 90,
      deliveryOption: deliveryOption || 'home_delivery',
      status: 'received',
      paidAt: new Date(),
    };

    mess.foodOrders.push(newOrder);
    await mess.save();

    // Create Notification
    await Notification.create({
      recipientId: req.user._id,
      title: '🍱 Mess Food Order Placed',
      message: `Your food order of ₹${newOrder.totalAmount} (${deliveryOption === 'home_delivery' ? 'Home Delivery to Room' : 'Mess Hall Pickup'}) is confirmed!`,
      type: 'notice',
    });

    return createdResponse(res, { order: newOrder }, 'Food order placed successfully!');
  } catch (err) {
    next(err);
  }
};

const addFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    let mess = await Mess.findOne();
    if (!mess) mess = await Mess.create({});

    mess.feedback.push({
      studentId: req.user._id,
      rating,
      comment,
      date: new Date(),
    });

    await mess.save();
    return successResponse(res, { mess }, 'Feedback submitted');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMessMenu,
  updateMessMenu,
  markAttendance,
  placeFoodOrder,
  addFeedback,
};
