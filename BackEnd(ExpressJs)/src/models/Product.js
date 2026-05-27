const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    // Nhiều hình ảnh cho swiper
    images: {
      type: [String],
      default: [],
    },
    // Danh mục
    category: {
      type: String,
      required: true,
      trim: true,
      // "Chạy bộ", "Lifestyle", "Bóng rổ", "Đá banh", "Training"
    },
    brand: {
      type: String,
      default: "SNEAKX",
    },
    tags: {
      type: [String],
      default: [],
    },
    // Giá
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discountPrice: {
      type: Number,
      default: null,
    },
    // Tồn kho
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Số lượng đã bán
    sold: {
      type: Number,
      default: 0,
    },
    // Sizes có sẵn
    sizes: {
      type: [String],
      default: ["38", "39", "40", "41", "42", "43", "44"],
    },
    // Màu sắc
    colors: {
      type: [String],
      default: [],
    },
    // Đánh giá
    averageRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    // Trạng thái
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ name: "text", description: "text", tags: "text" });

const Product = mongoose.model("Product", productSchema);
module.exports = Product;
