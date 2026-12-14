
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  ClipboardCheck,
  BookOpen,
  TrendingUp,
  Clock,
  Info,
  CheckCircle2,
} from "lucide-react";
import "./Notifications.css";

const defaultNotifications = [
  {
    id: 1,
    title: "Welcome to SkillTrace!",
    message:
      "Start your learning journey by taking a skill assessment and discovering your strengths.",
    type: "info",
    date: new Date().toISOString(),
    read: false,
  },
  {
    id: 2,
    title: "Complete your skill assessment",
    message:
      "Assess your Java, Python, DSA, or React knowledge to discover topics you can improve.",
    type: "assessment",
    date: new Date().toISOString(),
    read: false,
  },
  {
    id: 3,
    title: "Explore your learning paths",
    message:
      "Follow structured learning paths and mark topics as you complete them.",
    type: "learning",
    date: new Date().toISOString(),
    read: false,
  },
];

function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    let userId = user?._id || user?.id || user?.userId || user?.email;
    if (!userId) {
      const token = localStorage.getItem("token");
      if (token) {
        const part = token.split(".")[1];
        if (part) {
          const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
          userId = payload.id || payload._id || payload.userId || payload.sub || payload.email;
        }
      }
    }
    return userId ? String(userId) : null;
  } catch (error) {
    console.error("Unable to identify logged-in user:", error);
    return null;
  }
}

function getNotificationsKey() {
  const userId = getCurrentUserId();
  return userId ? `skillTraceNotifications_${userId}` : null;
}

function loadNotifications() {
  try {
    const key = getNotificationsKey();
    if (!key) return [];
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (Array.isArray(saved)) return saved;
    return defaultNotifications.map((item) => ({ ...item, id: `${Date.now()}_${item.id}` }));
  } catch {
    return [];
  }
}

function getNotificationIcon(type) {
  switch (type) {
    case "assessment":
      return <ClipboardCheck size={19} />;
    case "learning":
      return <BookOpen size={19} />;
    case "progress":
      return <TrendingUp size={19} />;
    case "reminder":
      return <Clock size={19} />;
    default:
      return <Info size={19} />;
  }
}

function formatNotificationDate(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Notifications() {
  const [notifications, setNotifications] = useState(loadNotifications);
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    const key = getNotificationsKey();
    if (key) localStorage.setItem(key, JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredNotifications = notifications.filter((notification) => {
    if (activeFilter === "unread") return !notification.read;
    if (activeFilter === "read") return notification.read;
    return true;
  });

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="notifications-page">
      <div className="notifications-heading">
        <div>
          <span className="notifications-eyebrow">
            <Bell size={15} /> STAY UPDATED
          </span>
          <h1>Notifications</h1>
          <p>
            Keep track of your assessments, learning activities, and updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <div className="notifications-unread-badge">
            {unreadCount} Unread
          </div>
        )}
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-icon">
          <Bell size={23} />
        </div>
        <div>
          <h2>
            {unreadCount > 0
              ? `You have ${unreadCount} unread notifications`
              : "You're all caught up!"}
          </h2>
          <p>
            {unreadCount > 0
              ? "Review your latest updates to stay on track."
              : "There are no unread notifications right now."}
          </p>
        </div>
      </div>

      <section className="notifications-panel">
        <div className="notifications-toolbar">
          <div className="notifications-filters">
            <button
              className={activeFilter === "all" ? "active" : ""}
              onClick={() => setActiveFilter("all")}
            >
              All
              <span>{notifications.length}</span>
            </button>

            <button
              className={activeFilter === "unread" ? "active" : ""}
              onClick={() => setActiveFilter("unread")}
            >
              Unread
              <span>{unreadCount}</span>
            </button>

            <button
              className={activeFilter === "read" ? "active" : ""}
              onClick={() => setActiveFilter("read")}
            >
              Read
              <span>{notifications.length - unreadCount}</span>
            </button>
          </div>

          <div className="notifications-actions">
            <button
              className="notifications-action-button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={15} />
              <span>Mark all read</span>
            </button>

            <button
              className="notifications-action-button delete"
              onClick={clearAllNotifications}
              disabled={notifications.length === 0}
            >
              <Trash2 size={15} />
              <span>Clear all</span>
            </button>
          </div>
        </div>

        <div className="notifications-list">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                className={`notification-item ${
                  notification.read ? "read" : "unread"
                }`}
                key={notification.id}
              >
                <div
                  className={`notification-item-icon ${notification.type}`}
                >
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="notification-item-content">
                  <div className="notification-item-title">
                    <h3>{notification.title}</h3>
                    {!notification.read && (
                      <span className="notification-new-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <span className="notification-date">
                    <Clock size={12} />
                    {formatNotificationDate(notification.date)}
                  </span>
                </div>

                <div className="notification-item-actions">
                  {!notification.read && (
                    <button
                      title="Mark as read"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CheckCircle2 size={17} />
                    </button>
                  )}

                  <button
                    className="notification-delete-button"
                    title="Delete notification"
                    onClick={() => deleteNotification(notification.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="notifications-empty">
              <div className="notifications-empty-icon">
                <Bell size={30} />
              </div>
              <h3>No notifications found</h3>
              <p>
                {activeFilter === "unread"
                  ? "You have no unread notifications."
                  : activeFilter === "read"
                    ? "You have no read notifications."
                    : "Your notifications will appear here."}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
