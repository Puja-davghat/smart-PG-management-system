const { successResponse } = require('../utils/apiResponse');
const Complaint = require('../models/Complaint');
const Payment = require('../models/Payment');
const Room = require('../models/Room');

// ─── AI Chatbot Assistant ──────────────────────────────────────────────────
const processAIChat = async (req, res, next) => {
  try {
    const { message } = req.body;
    const lower = (message || '').toLowerCase();

    let reply = '';
    let actionNeeded = false;
    let suggestedCategory = null;

    if (lower.includes('wifi') || lower.includes('internet') || lower.includes('network')) {
      reply = 'For Wi-Fi issues: Standard Wi-Fi password is available on your dashboard. If the router is down, I can automatically raise a high-priority Wi-Fi maintenance ticket for your room.';
      suggestedCategory = 'wifi';
      actionNeeded = true;
    } else if (lower.includes('water') || lower.includes('plumb') || lower.includes('tap') || lower.includes('leak')) {
      reply = 'Water issues are assigned SLA Priority 1. Please confirm if you would like me to dispatch the campus plumber immediately.';
      suggestedCategory = 'plumbing';
      actionNeeded = true;
    } else if (lower.includes('rent') || lower.includes('due') || lower.includes('pay') || lower.includes('invoice')) {
      reply = 'Rent payments are due on the 1st of every month. You can pay via UPI, Credit Card, or NetBanking directly in the Payments tab using Razorpay with instant digital receipt generation.';
    } else if (lower.includes('mess') || lower.includes('food') || lower.includes('lunch') || lower.includes('dinner')) {
      reply = 'Today\'s Mess Menu is updated daily under the Mess & Food section! You can also mark your meal attendance or request packed meals.';
    } else if (lower.includes('laundry') || lower.includes('wash') || lower.includes('iron')) {
      reply = 'Laundry pickups can be requested with 1-click in the Laundry section. Standard turnaround time is 24 hours.';
    } else {
      reply = `Thank you for asking! I'm SmartPG AI Assistant. For immediate room maintenance or complaints, feel free to use the Complaints section, or ask me about rent, mess, or visitor passes.`;
    }

    return successResponse(res, { reply, actionNeeded, suggestedCategory }, 'AI response generated');
  } catch (err) {
    next(err);
  }
};

// ─── AI Predictive Analytics ───────────────────────────────────────────────
const getPredictiveAnalytics = async (req, res, next) => {
  try {
    const pgId = req.user.pgId;

    const [payments, rooms] = await Promise.all([
      Payment.find({ propertyId: pgId }),
      Room.find({ propertyId: pgId }),
    ]);

    const totalBeds = rooms.reduce((acc, r) => acc + r.beds.length, 0);
    const occupiedBeds = rooms.reduce((acc, r) => acc + r.beds.filter((b) => b.isOccupied).length, 0);
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    const capturedCount = payments.filter((p) => p.status === 'captured').length;
    const totalCount = payments.length || 1;
    const onTimePaymentRate = Math.round((capturedCount / totalCount) * 100);

    const predictedLatePayments = Math.max(0, payments.filter((p) => p.status === 'pending').length);
    const estimatedNextMonthRevenue = occupiedBeds * (rooms[0]?.rentPerMonth || 8000);

    return successResponse(
      res,
      {
        predictions: {
          occupancyTrend: occupancyRate > 80 ? 'HIGH_DEMAND' : 'MODERATE',
          predictedOccupancyNextMonth: Math.min(100, occupancyRate + 5),
          onTimePaymentProbability: `${onTimePaymentRate}%`,
          predictedLatePaymentsCount: predictedLatePayments,
          estimatedNextMonthRevenue,
        },
      },
      'Predictive analytics generated'
    );
  } catch (err) {
    next(err);
  }
};

module.exports = {
  processAIChat,
  getPredictiveAnalytics,
};
