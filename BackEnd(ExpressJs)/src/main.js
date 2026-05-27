import express from "express";
import httpStatus from "http-status";
import cookieParser from "cookie-parser";
import cors from "cors";
import viewEngine from "./config/viewEngine";
import connectDB from "./config/configdb";
import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";
import cartRoutes from "./routes/cartRoutes";
import orderRoutes from "./routes/orderRoutes";
import { startAutoConfirmJob } from "./jobs/autoConfirmOrders";
import initAPI from "./routes/api";






const app = express();
const PORT = process.env.PORT || 8888;
connectDB();
startAutoConfirmJob(); // Khởi động auto-confirm job


// Cấu hình CORS để cho phép frontend gọi API và gửi cookie
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:8080",  // Vite dev server
      "http://localhost:3000",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
viewEngine(app);

authRoutes(app);
productRoutes(app);
cartRoutes(app);
orderRoutes(app);



initAPI(app);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Đã có lỗi xảy ra từ phía server!" });
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});
