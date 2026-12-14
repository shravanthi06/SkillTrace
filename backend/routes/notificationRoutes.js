
const express = require("express");

const {
  createNotification,
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All notification routes require login
router.use(protect);

// Create notification
router.post("/", createNotification);

// Get all notifications
router.get("/", getMyNotifications);

// Mark all notifications as read
router.put("/read-all", markAllNotificationsAsRead);

// Mark one notification as read
router.put("/:id/read", markNotificationAsRead);

// Delete notification
router.delete("/:id", deleteNotification);

module.exports = router;
