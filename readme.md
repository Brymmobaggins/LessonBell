# LessonBell 
**Never miss a lesson. Stay organised. Teach with confidence.**


![LessonBell Dashboard](FE\assests\project-screenshot.png)

![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4)
![PWA](https://img.shields.io/badge/PWA-Enabled-black)

## Overview

LessonBell is a Progressive Web Application (PWA) designed to help teachers manage their weekly teaching schedules, organise their classes and receive timely reminders before upcoming lessons.

Built with simplicity, accessibility and offline functionality in mind, LessonBell provides teachers with a central platform for managing their daily teaching responsibilities.

## The Problem

Teachers often manage multiple classes, subjects and teaching periods throughout the school day. Relying on printed timetables or memory can result in missed lessons, late arrivals and unnecessary interruptions.

LessonBell addresses this problem by digitising teaching schedules and providing automated lesson reminders.

## Key Features

- **Teacher Profile:** Create and manage a personalised teacher profile.
- **Class Management:** Organise classes and teaching assignments.
- **Weekly Timetable:** Configure and manage teaching schedules.
- **Smart Dashboard:** View current and upcoming lessons.
- **Automatic Lesson Reminders:** Receive notifications five minutes before scheduled lessons while the application is running.
- **Custom Notifications:** View branded in-app lesson reminders.
- **Native Notifications:** Receive system notifications on supported devices.
- **Duplicate Prevention:** Prevent repeated notifications for the same lesson.
- **Offline Support:** Access and manage teaching schedules without an active internet connection after initial caching.
- **PWA Installation:** Install LessonBell as a standalone application on supported devices.
- **Responsive Design:** Access LessonBell across desktop, tablet and mobile screens.
- **Persistent Storage:** Retain teacher information, classes and schedules across browser sessions.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| Tailwind CSS | Styling and responsive design |
| Vanilla JavaScript (ES6+) | Application logic |
| LocalStorage API | Persistent client-side data storage |
| Service Workers | Offline caching and native notifications |
| Cache Storage API | Application resource caching |
| Notifications API | System notifications |
| Web App Manifest | PWA configuration and installation |
| Font Awesome | Application icons |
| Git and GitHub | Version control |
| Netlify | Hosting and deployment |

## Application Architecture

LessonBell follows a modular, client-side architecture with clear separation of responsibilities.

The application separates its presentation, business logic, navigation, storage and notification functionality into independent JavaScript modules.

### Project Structure

```text
LessonBell/
├── FE/
│   ├── assests/
│   ├── dist/
│   ├── icons/
│   ├── js/
│   │   ├── confg/
│   │   │   └── appConfig.js
│   │   ├── modules/
│   │   │   ├── classMangement.js
│   │   │   ├── dashboard.js
│   │   │   ├── lessonForm.js
│   │   │   ├── lessonModal.js
│   │   │   ├── lessonReminder.js
│   │   │   ├── mobileTimetable.js
│   │   │   ├── navigation.js
│   │   │   ├── onboarding.js
│   │   │   ├── schoolPeriods.js
│   │   │   ├── splash.js
│   │   │   ├── teacherProfile.js
│   │   │   ├── timeTable.js
│   │   │   ├── timetableConfig.js
│   │   │   └── timeTableRenderer.js
│   │   ├── services/
│   │   │   └── storage.js
│   │   ├── app.js
│   │   └── utils.js
│   ├── index.html
│   ├── manifest.json
│   └── sw.js
├── css/
│   └── input.css
└── README.md
```

## How Lesson Reminders Work

LessonBell periodically checks the teacher's saved timetable against the current day and time.

When a scheduled lesson is within five minutes of starting, the application:

1. Identifies the upcoming lesson.
2. Checks whether a reminder has already been sent.
3. Displays a custom in-app notification.
4. Records the reminder to prevent duplicates.
5. Sends a native notification if permission has been granted.

Outdated reminder records are cleaned up during application startup.

## Offline Functionality

LessonBell uses a service worker and a versioned caching strategy to store essential application resources locally.

After the initial successful caching process, users can access their dashboard, view timetables and manage teaching schedules without an active internet connection.

Teacher profiles, classes and timetable records are stored locally on the user's device.

## Getting Started

### Clone the Repository

```bash
git clone https://github.com/Brymmobaggins/LessonBell.git
```

### Navigate to the Project

```bash
cd LessonBell
```

### Run Locally

1. Open the project in Visual Studio Code.
2. Serve the `FE` directory using a local development server.
3. Open the application in a supported web browser.
4. Create a teacher profile.
5. Add your classes and configure your weekly timetable.
6. Enable notifications.

## Known Limitations

- Application data is stored locally and does not currently synchronise across devices.
- Clearing browser site data may result in the loss of saved information.
- Reliable background reminders are not guaranteed when the application is completely closed.
- Native notification behaviour depends on browser and operating system support.
- An initial internet connection is required to download and cache application resources.

## Future Roadmap

- User authentication.
- Cloud-based data storage.
- Cross-device synchronisation.
- Reliable background push notifications.
- Customisable reminder intervals.
- Timetable import and export.
- Multi-school timetable support.

## Live Application

[Launch LessonBell](lessonBell.netlify.app)

## Current Version

**v1.0.0 — Initial Stable Release**

## Author

**Bakare Ibrahim**

Developer and Educator

[GitHub Profile](https://github.com/Brymmobaggins)

---

Built to simplify teaching schedules, improve time management and help teachers focus on what matters most — teaching.