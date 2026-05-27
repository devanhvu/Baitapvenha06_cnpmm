const cron = require("node-cron");
const ShoeOrder = require("../models/ShoeOrder");

/**
 * Job: Tự động xác nhận đơn hàng sau 30 phút
 * Chạy mỗi 2 phút để kiểm tra
 */
const startAutoConfirmJob = () => {
  cron.schedule("*/2 * * * *", async () => {
    try {
      const cutoff = new Date(Date.now() - 30 * 60 * 1000); // 30 phút trước

      const orders = await ShoeOrder.find({
        orderStatus: "pending",
        createdAt: { $lte: cutoff },
      });

      if (orders.length === 0) return;

      const now = new Date();
      for (const order of orders) {
        order.orderStatus  = "confirmed";
        order.confirmedAt  = now;
        order.statusHistory.push({
          status:    "confirmed",
          changedAt: now,
          changedBy: "auto",
          note:      "Tự động xác nhận sau 30 phút",
        });
        await order.save();
      }

      console.log(`[AutoConfirm] Đã tự động xác nhận ${orders.length} đơn hàng`);
    } catch (err) {
      console.error("[AutoConfirm] Lỗi:", err.message);
    }
  });

  console.log("✅ Auto-confirm job đã khởi động (kiểm tra mỗi 2 phút)");
};

module.exports = { startAutoConfirmJob };
