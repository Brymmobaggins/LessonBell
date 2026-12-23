/** @format */

import { getWeeklyLessons } from "../services/storage.js";
import { convertTimeToMinutes } from "../utils.js";

const sentReminders = new Set();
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

const testNotificationBtn = document.getElementById("testNotificationBtn");

if (testNotificationBtn) {
  testNotificationBtn.addEventListener("click", async () => {
    const permission = await requestNotificationPermission();

    if (permission === "granted") {
      showNotification(
        "LessonBell",
        "Notifications are working! You'll receive reminders before your scheduled lessons while LessonBell's reminder checker is running",
      );
    }
    enableNotifications();
  });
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
          const title = "LessonBell";
          const message = `${lesson.subject} - ${lesson.class} starts in 5 minutes (${lesson.startTime})`;

          await showNotification(title, message);

          sentReminders.add(reminderKey);
        }
      }
    }
  } finally {
    isCheckingReminders = false;

  }
}

function startReminderTimer() {
  if (reminderInterval !== null) return;

  checkLessonReminders().catch(console.error);

  reminderInterval = setInterval(() => {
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
