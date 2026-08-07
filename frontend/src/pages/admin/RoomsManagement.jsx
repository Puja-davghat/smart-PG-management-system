import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { BedDouble, Plus, Filter, CheckCircle2, XCircle, Tag } from 'lucide-react';

const AVAILABLE_FACILITIES = ['AC', 'Attached Bathroom', 'WiFi', 'Geyser', 'TV', 'Balcony', 'Housekeeping', 'Study Table', 'Wardrobe'];

const RoomsManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterType, setFilterType] = useState('all');

  const [formData, setFormData] = useState({
    roomNumber: '',
    floor: 1,
    roomType: 'double',
    sharingCount: 2,
    rentPerMonth: 8000,
    securityDeposit: 16000,
    facilities: ['AC', 'WiFi', 'Attached Bathroom'],
  });

  const fetchRooms = async () => {
    try {
      const res = await api.get('/rooms');
      setRooms(res.data.data.rooms || []);
    } catch (err) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const toggleFacility = (facility) => {
    setFormData((prev) => {
      const exists = prev.facilities.includes(facility);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((f) => f !== facility)
          : [...prev.facilities, facility],
      };
    });
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rooms', formData);
      toast.success('Room created successfully with facilities!');
      setShowAddModal(false);
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating room');
    }
  };

  const filteredRooms = rooms.filter((r) => {
    if (filterType === 'all') return true;
    return r.roomType === filterType;
  });

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BedDouble className="w-7 h-7 text-indigo-600" /> Room & Bed Management
            </h1>
            <p className="text-sm text-gray-500">Configure rooms, facilities tag list, and bed availability</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium shadow-md transition-all"
          >
            <Plus className="w-5 h-5" /> Add New Room
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3 bg-white dark:bg-gray-800 p-3 rounded-2xl border border-gray-200 dark:border-gray-700">
          <Filter className="w-5 h-5 text-gray-400 ml-2" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter Type:</span>
          {['all', 'single', 'double', 'triple', 'dormitory'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${
                filterType === type
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-48 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div
                key={room._id}
                className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
                      Floor {room.floor}
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1">Room #{room.roomNumber}</h3>
                  </div>
                  <span className="text-lg font-bold text-emerald-600">₹{room.rentPerMonth?.toLocaleString()}/mo</span>
                </div>

                {/* Facilities Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {(room.facilities || ['AC', 'WiFi', 'Attached Bathroom']).map((fac) => (
                    <span key={fac} className="text-[10px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Tag className="w-3 h-3 text-indigo-500" /> {fac}
                    </span>
                  ))}
                </div>

                {/* Bed Availability Grid */}
                <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Beds ({room.beds?.length})</p>
                  <div className="grid grid-cols-2 gap-2">
                    {room.beds?.map((bed) => (
                      <div
                        key={bed.bedNumber}
                        className={`p-2 rounded-xl border flex items-center justify-between text-xs font-medium ${
                          bed.isOccupied
                            ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-900/20'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20'
                        }`}
                      >
                        <span>Bed {bed.bedNumber}</span>
                        {bed.isOccupied ? <XCircle className="w-3.5 h-3.5 text-rose-500" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Room Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New Room</h2>
              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Room Number</label>
                  <input
                    type="text"
                    required
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                    placeholder="e.g. 101"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Floor</label>
                    <input
                      type="number"
                      required
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) })}
                      className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Sharing Beds</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={6}
                      value={formData.sharingCount}
                      onChange={(e) => setFormData({ ...formData, sharingCount: parseInt(e.target.value) })}
                      className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Rent / Bed (₹)</label>
                    <input
                      type="number"
                      required
                      value={formData.rentPerMonth}
                      onChange={(e) => setFormData({ ...formData, rentPerMonth: parseInt(e.target.value) })}
                      className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Deposit (₹)</label>
                    <input
                      type="number"
                      required
                      value={formData.securityDeposit}
                      onChange={(e) => setFormData({ ...formData, securityDeposit: parseInt(e.target.value) })}
                      className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                    />
                  </div>
                </div>

                {/* Facilities Multi-Select Tags */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2 block">
                    Facilities Provided (Select Tags)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_FACILITIES.map((fac) => {
                      const selected = formData.facilities.includes(fac);
                      return (
                        <button
                          key={fac}
                          type="button"
                          onClick={() => toggleFacility(fac)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                            selected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '}{fac}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Create Room</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default RoomsManagement;
