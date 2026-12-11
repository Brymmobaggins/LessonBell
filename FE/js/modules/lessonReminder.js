/** @format */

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

testNotificationBtn.addEventListener("click", async () => {
  const permission = await requestNotificationPermission();

  console.log("Permission status:", permission);

  if (permission === "granted") {
    showNotification(
      "LessonBell",
      "Your Mathematics lesson starts in 5 minutes.",
    );
  }
});

export function checkLessonReminders(){

}