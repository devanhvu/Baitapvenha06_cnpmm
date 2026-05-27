const Product = require("../models/Product");
const httpStatus = require("http-status").status;

// GET /api/products - Lấy danh sách sản phẩm (có filter theo category, search, sort, phân trang)
const getProducts = async (req, res) => {
  try {
    const { category, search, limit = 8, page = 1, sort = "newest" } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (search) filter.$text = { $search: search };

    // Xử lý sort
    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      sold: { sold: -1 },
      rating: { averageRating: -1 },
    };
    const sortObj = sortMap[sort] || { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Product.countDocuments(filter),
    ]);

    return res.status(httpStatus.OK).json({
      products,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
        hasMore: Number(page) < Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};


// GET /api/products/:slug - Lấy chi tiết sản phẩm theo slug
const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const product = await Product.findOne({ slug, isActive: true }).lean();

    if (!product) {
      return res.status(httpStatus.NOT_FOUND).json({ message: "Sản phẩm không tồn tại." });
    }

    // Lấy sản phẩm tương tự (cùng category, khác id, lấy 8 cái)
    const similar = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    })
      .limit(8)
      .select("name slug images price discountPrice stock sold averageRating category")
      .lean();

    return res.status(httpStatus.OK).json({ product, similar });
  } catch (error) {
    console.error(error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// GET /api/products/categories - Lấy danh sách danh mục
const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct("category", { isActive: true });
    return res.status(httpStatus.OK).json({ categories });
  } catch (error) {
    console.error(error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

// POST /api/products - Tạo sản phẩm mới (admin)
const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    return res.status(httpStatus.CREATED).json({ product });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(httpStatus.BAD_REQUEST).json({ message: "Slug đã tồn tại." });
    }
    console.error(error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi server." });
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  getCategories,
  createProduct,
};
