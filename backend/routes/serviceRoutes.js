const express = require("express");
const serviceController = require("../controllers/serviceController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", asyncHandler(serviceController.getServices));
router.post(
  "/",
  protect,
  requireAdmin,
  asyncHandler(serviceController.createService)
);
router.put(
  "/:id",
  protect,
  requireAdmin,
  asyncHandler(serviceController.updateService)
);
router.delete(
  "/:id",
  protect,
  requireAdmin,
  asyncHandler(serviceController.deleteService)
);

module.exports = router;
