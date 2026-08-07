import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { UtensilsCrossed, CheckCircle2, ShoppingBag, Truck, Building, CreditCard } from 'lucide-react';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const StudentMess = () => {
  const [menu, setMenu] = useState({});
  const [selectedDay, setSelectedDay] = useState('monday');
  const [deliveryOption, setDeliveryOption] = useState('home_delivery');
  const [selectedMealItem, setSelectedMealItem] = useState('');
  const [isOrdering, setIsOrdering] = useState(false);

  useEffect(() => {
    const fetchMess = async () => {
      try {
        const res = await api.get('/mess');
        if (res.data.data.mess?.weeklyMenu) setMenu(res.data.data.mess.weeklyMenu);
      } catch (_) {}
    };
    fetchMess();
  }, []);

  const handleRSVP = async (mealType) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await api.post('/mess/attendance', { date: today, mealType, status: 'attending' });
      toast.success(`RSVP confirmed for ${mealType}!`);
    } catch (_) {
      toast.error('RSVP failed');
    }
  };

  const handlePlaceOrder = async (mealItem, amount = 90) => {
    setIsOrdering(true);
    try {
      await api.post('/mess/order', {
        items: [mealItem],
        totalAmount: amount,
        deliveryOption,
      });

      toast.success(`🍱 Food Order Confirmed (${deliveryOption === 'home_delivery' ? 'Home Delivery to Room' : 'Mess Hall Pickup'})!`, { duration: 5000 });
    } catch (_) {
      toast.error('Food ordering failed');
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <StudentLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <UtensilsCrossed className="w-7 h-7 text-indigo-600" /> Today's Mess & Online Food Delivery
          </h1>
          <p className="text-sm text-gray-500">Browse today's menu, mark daily meal attendance, or order food with room delivery</p>
        </div>

        {/* Day Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {days.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDay(d)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl capitalize transition-all whitespace-nowrap ${
                selectedDay === d
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Delivery Options Selection */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <Truck className="w-4 h-4 text-indigo-600" /> Choose Order Delivery Option:
          </span>
          <div className="flex gap-2 text-xs">
            <button
              onClick={() => setDeliveryOption('home_delivery')}
              className={`px-3 py-1.5 rounded-xl font-medium border flex items-center gap-1.5 transition-all ${
                deliveryOption === 'home_delivery'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-gray-50 dark:bg-gray-700 text-gray-600 border-gray-200'
              }`}
            >
              <Truck className="w-3.5 h-3.5" /> Room Delivery
            </button>
            <button
              onClick={() => setDeliveryOption('mess_hall')}
              className={`px-3 py-1.5 rounded-xl font-medium border flex items-center gap-1.5 transition-all ${
                deliveryOption === 'mess_hall'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-gray-50 dark:bg-gray-700 text-gray-600 border-gray-200'
              }`}
            >
              <Building className="w-3.5 h-3.5" /> Mess Hall Pickup
            </button>
          </div>
        </div>

        {/* Meals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => {
            const mealText = menu[selectedDay]?.[meal] || 'Standard Fresh Meal Served (₹90)';
            return (
              <div key={meal} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-3 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 capitalize">{meal}</span>
                  <button
                    onClick={() => handleRSVP(meal)}
                    className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> RSVP Meal
                  </button>
                </div>

                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {mealText}
                </p>

                <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-medium">Extra Meal Order</span>
                  <button
                    disabled={isOrdering}
                    onClick={() => handlePlaceOrder(`${meal.toUpperCase()}: ${mealText}`, 90)}
                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl font-medium flex items-center gap-1 shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Order Online
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentMess;
