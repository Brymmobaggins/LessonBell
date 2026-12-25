/** @format */

// function get save teacher info and anothe to retrives it

const TEACHER_STORAGE_KEY = "lesson_bell_teacher_profile";
const SENT_REMINDERS_STORAGE_KEY = "lesson_bell_sent_reminders";
const WEEKLY_STORAGE_KEY = "lesson_bell_weekly_lessons";
const TEACHER_CLASSES_STORAGE_KEY = "lesson_bell_teacher_classes";

// Saves updated timetable lessons
function saveWeeklyLessons(weeklyLessons) {
  localStorage.setItem(WEEKLY_STORAGE_KEY, JSON.stringify(weeklyLessons));
}
// Retrieves timetable lesson
function getWeeklyLessons() {
  const savedWeeklyLessons = localStorage.getItem(WEEKLY_STORAGE_KEY);

  if (!savedWeeklyLessons) {
    return [];
  }
  try {
    return JSON.parse(savedWeeklyLessons);
  } catch (error) {
    return [];
  }
}

function saveTeacherProfile(teacherProfile) {
  localStorage.setItem(TEACHER_STORAGE_KEY, JSON.stringify(teacherProfile));
}

function getTeacherProfile() {
  const savedTeacherProfile = localStorage.getItem(TEACHER_STORAGE_KEY);

  if (!savedTeacherProfile) {
    return null;
  }
  try {
    return JSON.parse(savedTeacherProfile);
  } catch (error) {
    return null;
  }
}

// Saves updated class names
function saveTeacherClasses(teacherClasses) {
  localStorage.setItem(
    TEACHER_CLASSES_STORAGE_KEY,
    JSON.stringify(teacherClasses),
  );
}

// Retrieves saved class names
function getTeacherClasses() {
  const savedTeacherClasses = localStorage.getItem(TEACHER_CLASSES_STORAGE_KEY);

  if (!savedTeacherClasses) {
    return [];
  }

  try {
    const parsedClasses = JSON.parse(savedTeacherClasses);

    return Array.isArray(parsedClasses) ? parsedClasses : [];
  } catch (error) {
    return [];
  }
}

function saveSentReminders(sentReminders) {
  const sentRemindersArr = [...sentReminders];

  localStorage.setItem(
    SENT_REMINDERS_STORAGE_KEY,
    JSON.stringify(sentRemindersArr),
  );
}

function getSentReminders() {
  const savedSentReminders = localStorage.getItem(SENT_REMINDERS_STORAGE_KEY);

  if (!savedSentReminders) {
    return new Set();
  }

  try {
    const parsedReminders = JSON.parse(savedSentReminders);

    if (Array.isArray(parsedReminders)) {
      return new Set(parsedReminders);
    } else {
      return new Set();
    }
  } catch (error) {
    return new Set();
  }
}

function cleanupSentReminders() {
  const currentDate = new Date();

  const todayDateString = currentDate.toLocaleDateString("en-US");

  const savedReminders = [...getSentReminders()];

  const todaysReminders = savedReminders.filter((reminderKey) =>
    reminderKey.startsWith(`${todayDateString}-`)
  );

  const cleanedReminders = new Set(todaysReminders);

  saveSentReminders(cleanedReminders);

  return cleanedReminders;
}

export {
  saveSentReminders,
  getSentReminders,
  cleanupSentReminders,
  saveTeacherClasses,
  getTeacherClasses,
  saveWeeklyLessons,
  getWeeklyLessons,
  saveTeacherProfile,
  getTeacherProfile,
};
