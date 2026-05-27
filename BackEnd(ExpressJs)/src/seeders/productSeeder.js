/**
 * Seeder: Tạo dữ liệu sản phẩm mẫu cho SNEAKX
 * Chạy: node src/seeders/productSeeder.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connected");
};

const sampleProducts = [
  {
    name: "Nike Air Max 270 React",
    slug: "nike-air-max-270-react",
    description:
      "Giày chạy bộ Nike Air Max 270 React kết hợp công nghệ đệm Air Max 270 với React foam, mang lại cảm giác êm ái tối ưu. Thiết kế hiện đại phù hợp cả chạy bộ lẫn đường phố.",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=800&auto=format&fit=crop",
    ],
    category: "Chạy bộ",
    brand: "Nike",
    tags: ["nike", "air max", "chạy bộ", "react foam"],
    price: 3500000,
    discountPrice: 2990000,
    stock: 45,
    sold: 128,
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    colors: ["Trắng/Đen", "Đỏ/Đen", "Xanh Navy"],
    averageRating: 4.7,
    totalReviews: 96,
    isFeatured: true,
  },
  {
    name: "Adidas Ultraboost 22",
    slug: "adidas-ultraboost-22",
    description:
      "Ultraboost 22 với công nghệ Boost mang đến năng lượng hoàn trả vượt trội. Upper Primeknit+ thoáng khí và ôm sát chân. Phù hợp cho mọi cự ly chạy.",
    images: [
      "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop",
    ],
    category: "Chạy bộ",
    brand: "Adidas",
    tags: ["adidas", "ultraboost", "chạy bộ", "boost"],
    price: 4200000,
    discountPrice: null,
    stock: 23,
    sold: 87,
    sizes: ["38", "39", "40", "41", "42", "43"],
    colors: ["Core Black", "Cloud White", "Solar Red"],
    averageRating: 4.8,
    totalReviews: 74,
    isFeatured: true,
  },
  {
    name: "New Balance 574 Classic",
    slug: "new-balance-574-classic",
    description:
      "Phong cách retro kinh điển của New Balance 574. Đế ENCAP công nghệ cushioning thoải mái cho cả ngày dài. Icon của street style toàn cầu.",
    images: [
      "https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&auto=format&fit=crop",
    ],
    category: "Lifestyle",
    brand: "New Balance",
    tags: ["new balance", "574", "lifestyle", "retro"],
    price: 2800000,
    discountPrice: 2200000,
    stock: 12,
    sold: 203,
    sizes: ["36", "37", "38", "39", "40", "41", "42"],
    colors: ["Grey/White", "Navy/Red", "Olive"],
    averageRating: 4.6,
    totalReviews: 158,
    isFeatured: false,
  },
  {
    name: "Jordan Air 1 Mid",
    slug: "jordan-air-1-mid",
    description:
      "Air Jordan 1 Mid mang lại phong cách bóng rổ huyền thoại từ những năm 1985. Cổ giày cao bảo vệ mắt cá, đế Air unit êm ái. Biểu tượng của văn hóa sneaker.",
    images: [
      "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1621911864141-3234fd81c977?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1556906781-9a412961d28d?w=800&auto=format&fit=crop",
    ],
    category: "Bóng rổ",
    brand: "Jordan",
    tags: ["jordan", "air jordan", "bóng rổ", "high top"],
    price: 3200000,
    discountPrice: null,
    stock: 8,
    sold: 312,
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: ["Chicago Red/White", "Shadow", "Bred"],
    averageRating: 4.9,
    totalReviews: 241,
    isFeatured: true,
  },
  {
    name: "Puma RS-X Toys",
    slug: "puma-rs-x-toys",
    description:
      "Puma RS-X Toys lấy cảm hứng từ thời thập niên 80 với thiết kế chunky độc đáo. Công nghệ Running System giảm chấn vượt trội cho phong cách đường phố sôi động.",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&sat=-20",
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&auto=format&fit=crop",
    ],
    category: "Lifestyle",
    brand: "Puma",
    tags: ["puma", "rs-x", "lifestyle", "chunky"],
    price: 2500000,
    discountPrice: 1990000,
    stock: 0,
    sold: 67,
    sizes: ["38", "39", "40", "41", "42"],
    colors: ["Multi-color", "Black/White"],
    averageRating: 4.4,
    totalReviews: 43,
    isFeatured: false,
  },
  {
    name: "Nike Mercurial Vapor 15",
    slug: "nike-mercurial-vapor-15",
    description:
      "Giày đá banh Nike Mercurial Vapor 15 Elite với upper Vaporposite tổng hợp siêu nhẹ và bền. Đinh Vaporposite+ tạo lực bám tối ưu trên sân cỏ tự nhiên.",
    images: [
      "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&auto=format&fit=crop&hue=200",
      "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=800&auto=format&fit=crop",
    ],
    category: "Đá banh",
    brand: "Nike",
    tags: ["nike", "mercurial", "đá banh", "fg"],
    price: 5500000,
    discountPrice: 4500000,
    stock: 15,
    sold: 44,
    sizes: ["39", "40", "41", "42", "43", "44"],
    colors: ["Bright Crimson/Black", "Blue/Volt"],
    averageRating: 4.7,
    totalReviews: 32,
    isFeatured: false,
  },
  {
    name: "Nike Metcon 8 Training",
    slug: "nike-metcon-8-training",
    description:
      "Nike Metcon 8 - giày training tối thượng cho CrossFit và gym. Đế rộng siêu ổn định, upper thoáng khí. Dây kéo tích hợp giúp mang giày dễ dàng hơn.",
    images: [
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&auto=format&fit=crop",
    ],
    category: "Training",
    brand: "Nike",
    tags: ["nike", "metcon", "training", "crossfit", "gym"],
    price: 3100000,
    discountPrice: null,
    stock: 30,
    sold: 156,
    sizes: ["38", "39", "40", "41", "42", "43", "44", "45"],
    colors: ["Black/White", "Smoke Grey", "Volt/Black"],
    averageRating: 4.6,
    totalReviews: 118,
    isFeatured: false,
  },
  {
    name: "Converse Chuck Taylor All Star",
    slug: "converse-chuck-taylor-all-star",
    description:
      "Huyền thoại Converse Chuck Taylor All Star - biểu tượng thời trang street style hơn 100 năm. Canvas cao cấp, đế vulcanized bền bỉ. Phong cách không bao giờ lỗi mốt.",
    images: [
      "https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1494496195158-c3bc573bc4b3?w=800&auto=format&fit=crop",
    ],
    category: "Lifestyle",
    brand: "Converse",
    tags: ["converse", "chuck taylor", "lifestyle", "canvas", "classic"],
    price: 1800000,
    discountPrice: 1500000,
    stock: 60,
    sold: 521,
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43"],
    colors: ["Black", "White", "Red", "Navy", "Optical White"],
    averageRating: 4.5,
    totalReviews: 389,
    isFeatured: true,
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    // Xóa sản phẩm cũ (nếu có)
    await Product.deleteMany({});
    console.log("🗑️  Đã xóa sản phẩm cũ");

    // Tạo sản phẩm mới
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`✅ Đã tạo ${inserted.length} sản phẩm mẫu`);

    inserted.forEach((p) => console.log(`   - ${p.name} (${p.slug})`));
  } catch (error) {
    console.error("❌ Seed lỗi:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected");
  }
};

seedProducts();
