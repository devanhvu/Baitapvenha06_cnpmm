const Cart = require("../models/Cart");
const Product = require("../models/Product");
const httpStatus = require("http-status").status;

// Lấy hoặc tạo mới giỏ hàng của user
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
};

// ── GET /api/cart ─────────────────────────────────────────
const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    return res.status(httpStatus.OK).json(cart.toJSON());
  } catch (error) {
    console.error("getCart error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// ── POST /api/cart/add ────────────────────────────────────
// Body: { productId, size, color, quantity }
const addToCart = async (req, res) => {
  try {
    const { productId, size, color = "", quantity = 1 } = req.body;

    if (!productId || !size) {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Thiếu productId hoặc size." });
    }

    // Kiểm tra sản phẩm tồn tại
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(httpStatus.NOT_FOUND).json({ message: "Sản phẩm không tồn tại." });
    }

    if (product.stock < 1) {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Sản phẩm đã hết hàng." });
    }

    const qty = Math.max(1, Math.min(Number(quantity), product.stock));
    const cart = await getOrCreateCart(req.user.id);

    // Kiểm tra nếu item (cùng productId + size + color) đã tồn tại
    const existIdx = cart.items.findIndex(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size &&
        item.color === color
    );

    if (existIdx > -1) {
      // Tăng số lượng, không vượt stock
      const newQty = Math.min(cart.items[existIdx].quantity + qty, product.stock);
      cart.items[existIdx].quantity = newQty;
    } else {
      // Thêm mới
      cart.items.push({
        productId: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0] || "",
        price: product.price,
        discountPrice: product.discountPrice ?? null,
        size,
        color,
        quantity: qty,
        stock: product.stock,
      });
    }

    await cart.save();
    return res.status(httpStatus.OK).json(cart.toJSON());
  } catch (error) {
    console.error("addToCart error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// ── PATCH /api/cart/update ────────────────────────────────
// Body: { itemId, quantity }
const updateQuantity = async (req, res) => {
  try {
    const { itemId, quantity } = req.body;

    if (!itemId || quantity === undefined) {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Thiếu itemId hoặc quantity." });
    }

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(httpStatus.NOT_FOUND).json({ message: "Giỏ hàng không tồn tại." });

    const item = cart.items.id(itemId);
    if (!item) return res.status(httpStatus.NOT_FOUND).json({ message: "Sản phẩm không có trong giỏ." });

    const qty = Number(quantity);
    if (qty < 1) {
      // Xóa item nếu qty < 1
      item.deleteOne();
    } else {
      item.quantity = Math.min(qty, item.stock);
    }

    await cart.save();
    return res.status(httpStatus.OK).json(cart.toJSON());
  } catch (error) {
    console.error("updateQuantity error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// ── DELETE /api/cart/remove/:itemId ──────────────────────
const removeItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(httpStatus.NOT_FOUND).json({ message: "Giỏ hàng không tồn tại." });

    const item = cart.items.id(itemId);
    if (!item) return res.status(httpStatus.NOT_FOUND).json({ message: "Sản phẩm không có trong giỏ." });

    item.deleteOne();
    await cart.save();
    return res.status(httpStatus.OK).json(cart.toJSON());
  } catch (error) {
    console.error("removeItem error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// ── DELETE /api/cart/clear ────────────────────────────────
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    return res.status(httpStatus.OK).json({ message: "Đã xóa giỏ hàng.", items: [], totalItems: 0, totalPrice: 0 });
  } catch (error) {
    console.error("clearCart error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateQuantity,
  removeItem,
  clearCart,
};
