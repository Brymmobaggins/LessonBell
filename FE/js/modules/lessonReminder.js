/** @format */

import {
  getWeeklyLessons,
  saveSentReminders,
  cleanupSentReminders,
} from "../services/storage.js";
import { convertTimeToMinutes } from "../utils.js";
import { showScreen } from "./navigation.js";

const sentReminders = cleanupSentReminders();

let reminderInterval = null;

let isCheckingReminders = false;

// Custom lesson notification elements
const lessonNotificationContainer = document.getElementById(
  "lessonNotificationContainer",
);

const lessonNotificationCard = document.getElementById(
  "lessonNotificationCard",
);

const lessonNotificationSubject = document.getElementById(
  "lessonNotificationSubject",
);

const lessonNotificationClass = document.getElementById(
  "lessonNotificationClass",
);

const lessonNotificationTime = document.getElementById(
  "lessonNotificationTime",
);

const closeLessonNotificationBtn = document.getElementById(
  "closeLessonNotificationBtn",
);

const lessonNotificationActionBtn = document.getElementById(
  "lessonNotificationActionBtn",
);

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

async function showNotification(title, message, tag) {
  if (isNotificationSupported() && Notification.permission === "granted") {
    const registration = await navigator.serviceWorker.ready;

    return await registration.showNotification(title, {
      body: message,
      icon: "/assests/logo.jpg",
      badge: "/assests/logo.jpg",
      tag: tag,
      requireInteraction: true,
    });
  }

  return null;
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

async function checkLessonReminders(
  now = new Date(),
  reminderSet = sentReminders,
  shouldPersist = true,
  shouldNotify = true,
) {
  if (isCheckingReminders) {
    return;
  }

  isCheckingReminders = true;

  try {
    const weeklyLessonsArr = getWeeklyLessons();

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

      // Trigger an unsent reminder when a lesson starts in 1–5 minutes.
      if (
        minutesUntilLesson <= 5 &&
        minutesUntilLesson > 0 &&
        !reminderSet.has(reminderKey)
      ) {
        if (shouldNotify) {
          showCustomLessonNotification(lesson);
        }

        const message = `${lesson.subject} - ${lesson.class} starts in ${minutesUntilLesson} minute${minutesUntilLesson === 1 ? "" : "s"} (${lesson.startTime})`;

        reminderSet.add(reminderKey);

        if (shouldPersist) {
          saveSentReminders(reminderSet);
        }
        if (getNotificationPermission() === "granted" && shouldNotify) {
          const title = "LessonBell - Upcoming Lesson";

          try {
            await showNotification(title, message, `lessonbell-${reminderKey}`);
          } catch (error) {
            console.error("failed to display native notification", error);
          }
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
if (closeLessonNotificationBtn) {
  closeLessonNotificationBtn.addEventListener("click", hideCustomNotification);
}
function hideCustomNotification() {
  if (!lessonNotificationCard) return;

  lessonNotificationCard.classList.add("opacity-0", "translate-x-8");

  setTimeout(() => {
    lessonNotificationCard.classList.add("hidden");
  }, 300);
}

function showCustomLessonNotification(lesson) {
  if (!lessonNotificationCard) return;

  lessonNotificationSubject.textContent = lesson.subject;

  lessonNotificationClass.textContent = lesson.class;

  lessonNotificationTime.textContent = `Starts at ${lesson.startTime}`;

  lessonNotificationCard.classList.remove("hidden");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      lessonNotificationCard.classList.remove("opacity-0", "translate-x-8");
    });
  });
}
if (lessonNotificationActionBtn) {
  lessonNotificationActionBtn.addEventListener(
    "click",
    handleNotificationTimeTableClick,
  );
}
function handleNotificationTimeTableClick() {
  hideCustomNotification();
  showScreen("timetableScreen");
}

// async function testLessonReminder() {
//   const lesson = {
//     subject: "English language",
//     class: "Grade 8",
//     startTime: "12:30 PM",

//   };

//   const title = "lesson Bell - test reminder"

//  const message = `${lesson.subject} - ${lesson.class} starts in 5 minutes (${lesson.startTime})`;

//   const tag = `lessonbell-${Date.now()}`

//   await showNotification(title, message, tag)

//   showCustomLessonNotification(lesson)
// }

export {
  startReminderTimer,
  checkLessonReminders,
  enableNotifications,
  showNotification,
  showCustomLessonNotification,
  hideCustomNotification,
  requestNotificationPermission,
  getNotificationPermission,
  isNotificationSupported,
};
