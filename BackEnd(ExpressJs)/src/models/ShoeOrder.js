const mongoose = require("mongoose");

// Tự generate mã đơn hàng dạng SNEAKX-YYYYMMDD-XXXX
function generateOrderCode() {
  const date = new Date();
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SNEAKX-${ymd}-${rand}`;
}

const orderItemSchema = new mongoose.Schema(
  {
    productId:    { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name:         { type: String, required: true },
    slug:         { type: String },
    image:        { type: String, default: "" },
    price:        { type: Number, required: true },
    discountPrice:{ type: Number, default: null },
    size:         { type: String, required: true },
    color:        { type: String, default: "" },
    quantity:     { type: Number, required: true, min: 1 },
  },
  { _id: true }
);

// Lịch sử thay đổi trạng thái
const statusHistorySchema = new mongoose.Schema(
  {
    status:    { type: String, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, default: "system" }, // "system" | "auto" | userId string
    note:      { type: String, default: "" },
  },
  { _id: false }
);

const shoeOrderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      unique: true,
      default: generateOrderCode,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],

    // Địa chỉ giao hàng
    shippingAddress: {
      fullName: { type: String, required: true },
      phone:    { type: String, required: true },
      province: { type: String, required: true },
      district: { type: String, required: true },
      ward:     { type: String, required: true },
      street:   { type: String, required: true },
    },

    // Tiền
    subtotal:    { type: Number, required: true },
    shippingFee: { type: Number, default: 30000 },
    totalAmount: { type: Number, required: true },

    // Thanh toán
    paymentMethod: { type: String, enum: ["cod"], default: "cod" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },

    /*
     * Trạng thái đơn hàng (6 bước + cancel_requested):
     * pending          → Đơn hàng mới
     * confirmed        → Đã xác nhận (tự động 30' hoặc admin thủ công)
     * preparing        → Shop đang chuẩn bị hàng
     * shipping         → Đang giao hàng
     * delivered        → Đã giao thành công
     * cancelled        → Đã huỷ
     * cancel_requested → User yêu cầu huỷ khi đang preparing
     */
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "shipping", "delivered", "cancelled", "cancel_requested"],
      default: "pending",
    },

    // Lịch sử trạng thái
    statusHistory: [statusHistorySchema],

    // Yêu cầu huỷ đơn (khi đang preparing)
    cancelRequest: {
      reason:      { type: String, default: "" },
      requestedAt: { type: Date, default: null },
      handledAt:   { type: Date, default: null },
      handledBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      approved:    { type: Boolean, default: null }, // null=chưa xử lý, true=duyệt, false=từ chối
    },

    note: { type: String, default: "" },

    // Timestamps các bước
    confirmedAt:  { type: Date, default: null },
    preparingAt:  { type: Date, default: null },
    shippingAt:   { type: Date, default: null },
    deliveredAt:  { type: Date, default: null },
    cancelledAt:  { type: Date, default: null },
  },
  { timestamps: true }
);

shoeOrderSchema.index({ userId: 1, createdAt: -1 });
shoeOrderSchema.index({ orderCode: 1 });
shoeOrderSchema.index({ orderStatus: 1, createdAt: -1 });

const ShoeOrder = mongoose.model("ShoeOrder", shoeOrderSchema);
module.exports = ShoeOrder;
