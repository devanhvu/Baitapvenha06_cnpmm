const ShoeOrder = require("../models/ShoeOrder");
const Cart       = require("../models/Cart");
const httpStatus  = require("http-status").status;

// Helper: thêm statusHistory entry
const pushHistory = (order, status, changedBy = "system", note = "") => {
  order.statusHistory.push({ status, changedAt: new Date(), changedBy: String(changedBy), note });
};

// ══════════════════════════════════════════════════════════
//  USER ENDPOINTS
// ══════════════════════════════════════════════════════════

// POST /api/orders — Tạo đơn hàng COD
const createOrder = async (req, res) => {
  try {
    const { shippingAddress, note = "" } = req.body;
    const userId = req.user.id;

    // Validate địa chỉ
    const requiredFields = ["fullName", "phone", "province", "district", "ward", "street"];
    for (const field of requiredFields) {
      if (!shippingAddress?.[field]?.trim()) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: `Thiếu thông tin: ${field}` });
      }
    }

    // Validate SĐT
    const phoneRegex = /^(0|\+84)[3-9]\d{8}$/;
    if (!phoneRegex.test(shippingAddress.phone.replace(/\s/g, ""))) {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Số điện thoại không hợp lệ." });
    }

    // Lấy giỏ hàng
    const cart = await Cart.findOne({ userId });
    if (!cart || cart.items.length === 0) {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Giỏ hàng trống." });
    }

    // Tính tiền
    const subtotal    = cart.items.reduce((s, i) => s + (i.discountPrice ?? i.price) * i.quantity, 0);
    const shippingFee = 30000;
    const totalAmount = subtotal + shippingFee;

    // Tạo đơn
    const order = await ShoeOrder.create({
      userId,
      items: cart.items.map((i) => ({
        productId: i.productId, name: i.name, slug: i.slug,
        image: i.image, price: i.price, discountPrice: i.discountPrice,
        size: i.size, color: i.color, quantity: i.quantity,
      })),
      shippingAddress, subtotal, shippingFee, totalAmount,
      paymentMethod: "cod", paymentStatus: "pending", orderStatus: "pending",
      note,
      statusHistory: [{ status: "pending", changedBy: String(userId), note: "Đơn hàng được tạo" }],
    });

    // Xóa giỏ hàng
    cart.items = [];
    await cart.save();

    return res.status(httpStatus.CREATED).json({ message: "Đặt hàng thành công!", order });
  } catch (err) {
    console.error("createOrder error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// GET /api/orders — Lịch sử đơn hàng của user
const getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip  = (Number(page) - 1) * Number(limit);
    const query = { userId: req.user.id };
    if (status && status !== "all") query.orderStatus = status;

    const [orders, total] = await Promise.all([
      ShoeOrder.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      ShoeOrder.countDocuments(query),
    ]);

    return res.status(httpStatus.OK).json({
      orders,
      pagination: { total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    console.error("getMyOrders error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// GET /api/orders/:id — Chi tiết 1 đơn hàng
const getOrderById = async (req, res) => {
  try {
    const order = await ShoeOrder.findOne({ _id: req.params.id, userId: req.user.id }).lean();
    if (!order) return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy đơn hàng." });
    return res.status(httpStatus.OK).json({ order });
  } catch (err) {
    console.error("getOrderById error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// PATCH /api/orders/:id/cancel — Huỷ / Yêu cầu huỷ
const cancelOrder = async (req, res) => {
  try {
    const { reason = "" } = req.body;
    const order = await ShoeOrder.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy đơn hàng." });

    const now         = new Date();
    const minutesSince = (now - new Date(order.createdAt)) / 60000;
    const { orderStatus } = order;

    // Không thể huỷ nếu đang giao hoặc đã giao/huỷ
    if (["shipping", "delivered", "cancelled"].includes(orderStatus)) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "Không thể huỷ đơn hàng ở trạng thái này.",
      });
    }

    // Đang chờ yêu cầu huỷ rồi
    if (orderStatus === "cancel_requested") {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "Đã gửi yêu cầu huỷ, đang chờ shop xử lý.",
      });
    }

    // pending hoặc confirmed trong 30 phút → huỷ ngay
    if (["pending", "confirmed"].includes(orderStatus) && minutesSince <= 30) {
      order.orderStatus = "cancelled";
      order.cancelledAt = now;
      pushHistory(order, "cancelled", req.user.id, reason || "User huỷ đơn");
      await order.save();
      return res.status(httpStatus.OK).json({ message: "Đã huỷ đơn hàng.", order });
    }

    // pending/confirmed sau 30 phút → không cho huỷ
    if (["pending", "confirmed"].includes(orderStatus) && minutesSince > 30) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "Đã quá 30 phút, không thể huỷ đơn hàng này.",
      });
    }

    // preparing → gửi yêu cầu huỷ
    if (orderStatus === "preparing") {
      if (!reason?.trim()) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Vui lòng nhập lý do huỷ đơn." });
      }
      order.orderStatus          = "cancel_requested";
      order.cancelRequest.reason      = reason;
      order.cancelRequest.requestedAt = now;
      pushHistory(order, "cancel_requested", req.user.id, `Yêu cầu huỷ: ${reason}`);
      await order.save();
      return res.status(httpStatus.OK).json({
        message: "Đã gửi yêu cầu huỷ đơn đến shop. Vui lòng chờ phản hồi.",
        order,
      });
    }

    return res.status(httpStatus.BAD_REQUEST).json({ message: "Không thể huỷ đơn hàng này." });
  } catch (err) {
    console.error("cancelOrder error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// ══════════════════════════════════════════════════════════
//  ADMIN ENDPOINTS
// ══════════════════════════════════════════════════════════

// GET /api/admin/orders — Tất cả đơn hàng
const adminGetOrders = async (req, res) => {
  try {
    const { page = 1, limit = 15, status, search } = req.query;
    const skip  = (Number(page) - 1) * Number(limit);
    const query = {};

    if (status && status !== "all") query.orderStatus = status;
    if (search) {
      query.$or = [
        { orderCode: { $regex: search, $options: "i" } },
        { "shippingAddress.fullName": { $regex: search, $options: "i" } },
        { "shippingAddress.phone": { $regex: search, $options: "i" } },
      ];
    }

    const [orders, total] = await Promise.all([
      ShoeOrder.find(query)
        .populate("userId", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      ShoeOrder.countDocuments(query),
    ]);

    return res.status(httpStatus.OK).json({
      orders,
      pagination: { total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    console.error("adminGetOrders error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// GET /api/admin/orders/:id — Chi tiết đơn (admin)
const adminGetOrderById = async (req, res) => {
  try {
    const order = await ShoeOrder.findById(req.params.id)
      .populate("userId", "username email profile")
      .lean();
    if (!order) return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy đơn hàng." });
    return res.status(httpStatus.OK).json({ order });
  } catch (err) {
    console.error("adminGetOrderById error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// PATCH /api/admin/orders/:id/status — Cập nhật trạng thái
const adminUpdateStatus = async (req, res) => {
  try {
    const { status, note = "" } = req.body;
    const validNext = {
      pending:    ["confirmed", "cancelled"],
      confirmed:  ["preparing", "cancelled"],
      preparing:  ["shipping"],
      shipping:   ["delivered"],
    };

    const order = await ShoeOrder.findById(req.params.id);
    if (!order) return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy đơn hàng." });

    const allowed = validNext[order.orderStatus];
    if (!allowed || !allowed.includes(status)) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: `Không thể chuyển từ "${order.orderStatus}" sang "${status}".`,
      });
    }

    const now = new Date();
    order.orderStatus = status;

    // Cập nhật timestamp tương ứng
    const tsMap = { confirmed: "confirmedAt", preparing: "preparingAt", shipping: "shippingAt", delivered: "deliveredAt", cancelled: "cancelledAt" };
    if (tsMap[status]) order[tsMap[status]] = now;

    // Nếu xác nhận thủ công, đánh dấu changedBy là admin
    pushHistory(order, status, req.user.id, note || `Admin cập nhật: ${status}`);

    // Nếu huỷ đơn đang cancel_requested → cũng clear request
    if (status === "cancelled" && order.cancelRequest?.requestedAt) {
      order.cancelRequest.handledAt  = now;
      order.cancelRequest.handledBy  = req.user.id;
      order.cancelRequest.approved   = true;
    }

    await order.save();
    return res.status(httpStatus.OK).json({ message: "Cập nhật trạng thái thành công.", order });
  } catch (err) {
    console.error("adminUpdateStatus error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// PATCH /api/admin/orders/:id/handle-cancel — Duyệt/Từ chối yêu cầu huỷ
const adminHandleCancel = async (req, res) => {
  try {
    const { approved, note = "" } = req.body; // approved: true | false

    const order = await ShoeOrder.findById(req.params.id);
    if (!order) return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy đơn hàng." });

    if (order.orderStatus !== "cancel_requested") {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Đơn hàng không có yêu cầu huỷ." });
    }

    const now = new Date();
    order.cancelRequest.handledAt  = now;
    order.cancelRequest.handledBy  = req.user.id;
    order.cancelRequest.approved   = approved;

    if (approved) {
      order.orderStatus = "cancelled";
      order.cancelledAt = now;
      pushHistory(order, "cancelled", req.user.id, `Admin duyệt huỷ: ${note}`);
    } else {
      // Từ chối → quay về preparing
      order.orderStatus = "preparing";
      pushHistory(order, "preparing", req.user.id, `Admin từ chối yêu cầu huỷ: ${note}`);
    }

    await order.save();
    return res.status(httpStatus.OK).json({
      message: approved ? "Đã xác nhận huỷ đơn hàng." : "Đã từ chối yêu cầu huỷ.",
      order,
    });
  } catch (err) {
    console.error("adminHandleCancel error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// GET /api/admin/orders/stats — Thống kê nhanh
const adminGetStats = async (req, res) => {
  try {
    const counts = await ShoeOrder.aggregate([
      { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
    ]);
    const stats = {};
    counts.forEach(({ _id, count }) => { stats[_id] = count; });
    stats.total = Object.values(stats).reduce((a, b) => a + b, 0);
    return res.status(httpStatus.OK).json({ stats });
  } catch (err) {
    console.error("adminGetStats error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

module.exports = {
  createOrder, getMyOrders, getOrderById, cancelOrder,
  adminGetOrders, adminGetOrderById, adminUpdateStatus, adminHandleCancel, adminGetStats,
};
