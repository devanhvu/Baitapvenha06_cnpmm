const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    // Snapshot thông tin tại thời điểm thêm (tránh join)
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true },
    discountPrice: { type: Number, default: null },
    size: { type: String, required: true },
    color: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    stock: { type: Number, default: 0 },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // 1 user = 1 cart document
    },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

// Virtual: tổng tiền
cartSchema.virtual("totalPrice").get(function () {
  // return this.items.reduce((sum, item) => {
  //   const unitPrice = item.discountPrice ?? item.price;
  //   return sum + unitPrice * item.quantity;
  // }, 0);
  let total = 0;
  for (let i = 0; i < this.items.length; i++) {
    const item = this.items[i];

    const unitPrice = item.discountPrice ?? item.price;

    total += unitPrice * item.quantity;
  }
  return total;
});

// Virtual: tổng số lượng
cartSchema.virtual("totalItems").get(function () {
  // return this.items.reduce((sum, item) => sum + item.quantity, 0);
  let total = 0;
  for (let i = 0; i < this.items.length; i++) {
    const item = this.items[i];
    total += item.quantity;
  }
  return total;
});

cartSchema.set("toJSON", { virtuals: true });
cartSchema.set("toObject", { virtuals: true });

const Cart = mongoose.model("Cart", cartSchema);
module.exports = Cart;
