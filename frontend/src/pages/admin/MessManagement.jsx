import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { UtensilsCrossed, Calendar, CheckSquare, Star } from 'lucide-react';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const MessManagement = () => {
  const [menu, setMenu] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState('monday');

  const fetchMenu = async () => {
    try {
      const res = await api.get('/mess');
      if (res.data.data.mess?.weeklyMenu) {
        setMenu(res.data.data.mess.weeklyMenu);
      }
    } catch (err) {
      toast.error('Failed to load mess menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleSaveMenu = async () => {
    try {
      await api.put('/mess/menu', { weeklyMenu: menu });
      toast.success('Weekly mess menu saved successfully!');
    } catch (err) {
      toast.error('Failed to save menu');
    }
  };

  const handleMenuChange = (day, meal, val) => {
    setMenu({
      ...menu,
      [day]: {
        ...menu[day],
        [meal]: val,
      },
    });
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <UtensilsCrossed className="w-7 h-7 text-indigo-600" /> Mess & Meal Planner
            </h1>
            <p className="text-sm text-gray-500">Configure weekly breakfast, lunch, snacks, and dinner options for residents</p>
          </div>
          <button
            onClick={handleSaveMenu}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium shadow-md transition-all"
          >
            Save Weekly Menu
          </button>
        </div>

        {/* Day Selector Tabs */}
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto pb-2">
          {days.map((d) => (
            <button
              key={d}
              onClick={() => setActiveDay(d)}
              className={`px-4 py-2 text-sm font-semibold rounded-xl capitalize transition-all whitespace-nowrap ${
                activeDay === d
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Meal Editor Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white capitalize flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" /> {activeDay} Menu Configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => (
              <div key={meal} className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider capitalize">{meal}</label>
                <input
                  type="text"
                  value={menu[activeDay]?.[meal] || ''}
                  onChange={(e) => handleMenuChange(activeDay, meal, e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm font-medium text-gray-900 dark:text-white"
                  placeholder={`Enter ${meal} items...`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default MessManagement;
