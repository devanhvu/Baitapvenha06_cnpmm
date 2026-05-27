const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { verifyToken, authorizeRole } = require("../middleware/authMiddleware");

const initProductRoute = (app) => {
  // Public routes
  router.get("/categories", productController.getCategories);
  router.get("/", productController.getProducts);
  router.get("/:slug", productController.getProductBySlug);

  // Admin only
  router.post(
    "/",
    verifyToken,
    authorizeRole("admin"),
    productController.createProduct
  );

  return app.use("/api/products", router);
};

module.exports = initProductRoute;
