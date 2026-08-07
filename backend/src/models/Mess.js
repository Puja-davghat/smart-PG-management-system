const mongoose = require('mongoose');

const dayMenuSchema = new mongoose.Schema({
  breakfast: { type: String, default: '' },
  lunch: { type: String, default: '' },
  snacks: { type: String, default: '' },
  dinner: { type: String, default: '' },
});

const messSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
    },
    weeklyMenu: {
      monday: dayMenuSchema,
      tuesday: dayMenuSchema,
      wednesday: dayMenuSchema,
      thursday: dayMenuSchema,
      friday: dayMenuSchema,
      saturday: dayMenuSchema,
      sunday: dayMenuSchema,
    },
    dailyAttendance: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        date: { type: String, required: true },
        mealType: { type: String, enum: ['breakfast', 'lunch', 'snacks', 'dinner'], required: true },
        status: { type: String, enum: ['attending', 'skipped'], default: 'attending' },
      },
    ],
    foodOrders: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        items: [String],
        totalAmount: Number,
        deliveryOption: { type: String, enum: ['home_delivery', 'mess_hall'], default: 'home_delivery' },
        status: { type: String, enum: ['received', 'preparing', 'delivered'], default: 'received' },
        paidAt: { type: Date, default: Date.now },
      },
    ],
    feedback: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        comment: String,
        date: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Mess', messSchema);
