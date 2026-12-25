/** @format */

import {
  getWeeklyLessons,
  saveSentReminders,
  cleanupSentReminders,
} from "../services/storage.js";
import { convertTimeToMinutes } from "../utils.js";

const sentReminders = cleanupSentReminders();

let reminderInterval = null;

let isCheckingReminders = false;

function isNotificationSupported() {
  return "Notification" in window;
}

function getNotificationPermission() {
  if (!isNotificationSupported()) {
    return "Unsupported";
  }

  return Notification.permission;
}

async function requestNotificationPermission() {
  if (!isNotificationSupported()) {
    return "Unsupported";
  }

  const permission = await Notification.requestPermission();

  return permission;
}

async function showNotification(title, message) {
  if (isNotificationSupported() && Notification.permission === "granted") {
    const registration = await navigator.serviceWorker.ready;

    await registration.showNotification(title, {
      body: message,
    });
  }
}

async function enableNotifications() {
  const permission = await requestNotificationPermission();

  if (permission === "granted") {
    const registration = await navigator.serviceWorker.ready;

    await registration.showNotification("LessonBell", {
      body: "Service worker notification are working!",
    });
  } else if (permission === "denied") {
    console.log("notification denied");
  } else if (permission === "Unsupported") {
    console.log("notification unsupported");
  } else if (permission === "default") {
    console.log("notification default");
  }
  return permission;
}

const notificationBtnText = document.getElementById("notificationBtnText");
const enableNotificationBtn = document.getElementById("enableNotificationBtn");

if (enableNotificationBtn) {
  enableNotificationBtn.addEventListener("click", async () => {
    const permission = await requestNotificationPermission();

    if (permission === "granted") {
      await showNotification(
        "LessonBell - Notification",
        "LessonBell will remind you 5 minutes before your scheduled lessons while the app is running.",
      );

      notificationBtnText.textContent = "Notifications Enabled";
      enableNotificationBtn.disabled = true;
    }
  });

  if (getNotificationPermission() === "granted") {
    notificationBtnText.textContent = "Notifications Enabled";
    enableNotificationBtn.disabled = true;
  }
}

async function checkLessonReminders() {
  if (isCheckingReminders) {
    return;
  }

  isCheckingReminders = true;

  try {
    const weeklyLessonsArr = getWeeklyLessons();

    const now = new Date();

    const currentDay = now.toLocaleDateString("en-US", {
      weekday: "long",
    });

    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todayLessonsArr = weeklyLessonsArr.filter((lesson) => {
      return lesson.day === currentDay;
    });

    for (const lesson of todayLessonsArr) {
      const lessonStartMinutes = convertTimeToMinutes(lesson.startTime);

      const minutesUntilLesson = lessonStartMinutes - currentMinutes;

      const reminderKey = `${now.toLocaleDateString("en-US")}-${lesson.periodId}`;

      // “If the lesson starts in five minutes AND we haven't sent its reminder, proceed.”
      if (minutesUntilLesson === 5 && !sentReminders.has(reminderKey)) {
        if (getNotificationPermission() === "granted") {
          const title = "LessonBell - Upcoming Lessson";

          const message = `${lesson.subject} - ${lesson.class} starts in 5 minutes (${lesson.startTime})`;

          await showNotification(title, message);

          sentReminders.add(reminderKey);

          saveSentReminders(sentReminders);
        }
      }
    }
  } finally {
    isCheckingReminders = false;
  }
}

function startReminderTimer() {
  if (reminderInterval !== null) return;

  console.log("Reminder timer started");

  checkLessonReminders().catch(console.error);

  reminderInterval = setInterval(() => {
    console.log("Checking lesson reminders...");
    checkLessonReminders().catch(console.error);
  }, 30000);
}

export {
  startReminderTimer,
  checkLessonReminders,
  enableNotifications,
  showNotification,
  requestNotificationPermission,
  getNotificationPermission,
  isNotificationSupported,
};
