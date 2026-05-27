const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const { verifyToken } = require("../middleware/authMiddleware");

const initCartRoute = (app) => {
  // Tất cả route giỏ hàng đều yêu cầu đăng nhập
  router.use(verifyToken);

  router.get("/", cartController.getCart);
  router.post("/add", cartController.addToCart);
  router.patch("/update", cartController.updateQuantity);
  router.delete("/remove/:itemId", cartController.removeItem);
  router.delete("/clear", cartController.clearCart);

  return app.use("/api/cart", router);
};

module.exports = initCartRoute;
