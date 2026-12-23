/** @format */

self.addEventListener("install", (event) => {
  console.log("LessonBell Service Worker Installed");
});


self.addEventListener("activate", (event)=>{
  console.log("lessonBell Service Worker activated")
})