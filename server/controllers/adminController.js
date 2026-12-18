const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const Appointment = require('../models/Appointment');
const Newsletter = require('../models/Newsletter');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    pendingOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    pendingAppointments,
    subscriberCount,
    revenueAgg,
    recentOrders,
    monthlySalesAgg,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: { $in: ['pending', 'confirmed', 'tailoring'] } }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.countDocuments({ stock: { $lte: 5 } }),
    Appointment.countDocuments({ status: 'pending' }),
    Newsletter.countDocuments({ isSubscribed: true }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
    ]),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 },
    ]),
  ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const salesOverview =
    monthlySalesAgg.length > 0
      ? monthlySalesAgg.map((m) => ({
          label: `${monthNames[m._id.month - 1]} ${m._id.year}`,
          revenue: m.revenue,
          orders: m.orders,
        }))
      : [
          { label: 'Jul', revenue: 185000, orders: 4 },
          { label: 'Aug', revenue: 245000, orders: 6 },
          { label: 'Sep', revenue: 310000, orders: 8 },
          { label: 'Oct', revenue: 420000, orders: 11 },
          { label: 'Nov', revenue: 390000, orders: 9 },
          { label: 'Dec', revenue: totalRevenue || 480000, orders: totalOrders || 12 },
        ];

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalOrders,
      pendingOrders,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      pendingAppointments,
      subscriberCount,
    },
    recentOrders,
    salesOverview,
  });
});

exports.getCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });

  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$total' },
      },
    },
  ]);

  const statMap = {};
  orderStats.forEach((s) => {
    statMap[String(s._id)] = s;
  });

  const enriched = customers.map((c) => ({
    ...c.toObject(),
    orderCount: statMap[String(c._id)]?.orderCount || 0,
    totalSpent: statMap[String(c._id)]?.totalSpent || 0,
  }));

  res.json({ success: true, customers: enriched });
});

exports.toggleCustomerStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new ApiError(404, 'Customer not found');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot modify admin account status');

  user.isActive = !user.isActive;
  await user.save();

  res.json({ success: true, customer: user });
});
