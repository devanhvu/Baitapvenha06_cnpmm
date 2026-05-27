const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/orderController");
const { verifyToken, authorizeRole } = require("../middleware/authMiddleWare");

const initOrderRoute = (app) => {
  // ── USER routes (yêu cầu đăng nhập) ──────────────────────
  router.use("/api/orders", verifyToken);
  router.post  ("/api/orders",              ctrl.createOrder);
  router.get   ("/api/orders",              ctrl.getMyOrders);
  router.get   ("/api/orders/:id",          ctrl.getOrderById);
  router.patch ("/api/orders/:id/cancel",   ctrl.cancelOrder);

  // ── ADMIN routes (yêu cầu role admin) ────────────────────
  router.use("/api/admin/orders", verifyToken, authorizeRole("admin"));
  router.get   ("/api/admin/orders/stats",          ctrl.adminGetStats);
  router.get   ("/api/admin/orders",                ctrl.adminGetOrders);
  router.get   ("/api/admin/orders/:id",            ctrl.adminGetOrderById);
  router.patch ("/api/admin/orders/:id/status",     ctrl.adminUpdateStatus);
  router.patch ("/api/admin/orders/:id/handle-cancel", ctrl.adminHandleCancel);

  return app.use(router);
};

module.exports = initOrderRoute;
