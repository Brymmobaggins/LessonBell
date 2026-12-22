/** @format */

import { getWeeklyLessons } from "../services/storage.js";
import { convertTimeToMinutes } from "../utils.js";

const sentReminders = new Set();
let reminderInterval = null;

export function isNotificationSupported() {
  return "Notification" in window;
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) {
    return "Unsupported";
  }

  return Notification.permission;
}

export async function requestNotificationPermission() {
  if (!isNotificationSupported()) {
    return "Unsupported";
  }

  const permission = await Notification.requestPermission();

  return permission;
}

export async function enableNotifications() {
  const permission = await requestNotificationPermission();

  if (permission === "granted") {
    console.log("notification enble successfully");
  } else if (permission === "denied") {
    console.log("notification denied");
  } else if (permission === "Unsupported") {
    console.log("notification unsupported");
  } else if (permission === "default") {
    console.log("notification default");
  }
  return permission;
}

export function showNotification(title, message) {
  if (isNotificationSupported() && Notification.permission === "granted") {
    new Notification(title, {
      body: message,
    });
  }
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
  });
}

export function checkLessonReminders() {
  const weeklyLessonsArr = getWeeklyLessons();

  const now = new Date();

  const currentDay = now.toLocaleDateString("en-us", {
    weekday: "long",
  });

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const todayLessonsArr = weeklyLessonsArr.filter((lesson) => {
    return lesson.day === currentDay;
  });

  todayLessonsArr.forEach((lesson) => {
    const lessonStartMinutes = convertTimeToMinutes(lesson.startTime);

    const minutesUntilLesson = lessonStartMinutes - currentMinutes;

    const reminderKey = `${now.toLocaleDateString("en-us")}-${lesson.periodId}`;

    // “If the lesson starts in five minutes AND we haven't sent its reminder, proceed.”
    if (minutesUntilLesson === 5 && !sentReminders.has(reminderKey)) {
      if (getNotificationPermission() === "granted") {
        const title = "LessonBell";
        const message = `${lesson.subject} - ${lesson.class} starts in 5 minutes (${lesson.startTime})`;

        showNotification(title, message);

        sentReminders.add(reminderKey);
      }
    }
  });
}

export function startReminderTimer() {
  if (reminderInterval !== null) return;

  checkLessonReminders();

  reminderInterval = setInterval(() => {
    checkLessonReminders();
  }, 30000);
}
