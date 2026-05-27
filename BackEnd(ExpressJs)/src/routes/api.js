const express = require("express");
const router = express.Router();
const { verifyToken, authorizeRole } = require("../middleware/authMiddleware");
const { validateProfileUpdate } = require("../validations/validator");
const profileController = require("../controllers/profileController");


const initAPI = (app) => {
  router.get("/", (req, res) => {
    return res.send("Homepage");
  });
  router.get(
    "/user/profile",
    authorizeRole("user"),
    profileController.userProfile,
  );
  router.put(
    "/user/profile",
    authorizeRole("user"),
    validateProfileUpdate,
    profileController.updateProfile,
  );
  router.get(
    "/admin/profile",
    authorizeRole("admin"),
    profileController.adminProfile,
  );
  router.put(
    "/admin/profile",
    authorizeRole("admin"),
    validateProfileUpdate,
    profileController.updateProfile,
  );
  return app.use("/",verifyToken, router);
};
module.exports = initAPI;
