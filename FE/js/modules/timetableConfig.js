/** @format */

import { schoolPeriods } from "./schoolPeriods.js";
import {
  getTeacherClasses,
  saveTeacherClasses,
  getWeeklyLessons,
  saveWeeklyLessons,
  getTeacherProfile,
} from "../services/storage.js";
import { updateDailyCountLesson, updateDropdownAppearance } from "../utils.js";
import { closeTimetableConfigurationModal } from "./lessonModal.js";
import { refreshTimetableViews } from "./timeTable.js";

export function initializeTimetableConfiguration() {
  const weekdayNavigation = document.getElementById("weekdayNavigation");
  const selectedDayHeading = document.getElementById("selectedDayHeading");
  const dailyLessonCount = document.getElementById("dailyLessonCount");

  const saveDailyTimetableBtn = document.getElementById(
    "saveDailyTimetableBtn",
  );
  const dailySaveFeedback = document.getElementById("dailySaveFeedback");
  const backToDashboardBtn = document.getElementById("backToDashboardBtn");
  const unsavedChangesModal = document.getElementById("unsavedChangesModal");
  const stayOnTimetableBtn = document.getElementById("stayOnTimetableBtn");
  const leaveWithoutSavingBtn = document.getElementById(
    "leaveWithoutSavingBtn",
  );

  const manageClassesBtn = document.getElementById("manageClassesBtn");
  const closeClassManagementBtn = document.getElementById(
    "closeClassManagementBtn",
  );
  const classManagementPanel = document.getElementById("classManagementPanel");

  const savedClassesContainer = document.getElementById(
    "savedClassesContainer",
  );

  const renameClassPanel = document.getElementById("renameClassPanel");
  const renameClassInput = document.getElementById("renameClassInput");
  const renameClassFeedback = document.getElementById("renameClassFeedback");
  const cancelRenameClassBtn = document.getElementById("cancelRenameClassBtn");
  const saveRenamedClassBtn = document.getElementById("saveRenamedClassBtn");
  const deleteClassModal = document.getElementById("deleteClassModal");
  const deleteClassName = document.getElementById("deleteClassName");
  const cancelDeleteClassBtn = document.getElementById("cancelDeleteClassBtn");
  const confirmDeleteClassBtn = document.getElementById(
    "confirmDeleteClassBtn",
  );

  let selectedClassToRename = null;
  let selectedClassToDelete = null;

  if (savedClassesContainer) {
    savedClassesContainer.addEventListener("click", (event) => {
      const clickedDeleteBtn = event.target.closest(".delete-class-btn");
      if (clickedDeleteBtn) {
        selectedClassToDelete = clickedDeleteBtn.dataset.className;

        // Close the three-dot menu
        const actionMenu = clickedDeleteBtn.closest(".class-action-menu");

        if (actionMenu) {
          actionMenu.classList.add("hidden");
        }

        deleteClassName.textContent = selectedClassToDelete;

        deleteClassModal.classList.remove("hidden");

        return;
      }

      // Handle Rename button first
      const clickedRenameBtn = event.target.closest(".rename-class-btn");
      if (clickedRenameBtn) {
        selectedClassToRename = clickedRenameBtn.dataset.className;

        // Close the three-dot menu
        const actionMenu = clickedRenameBtn.closest(".class-action-menu");

        if (actionMenu) {
          actionMenu.classList.add("hidden");
        }

        renameClassInput.value = selectedClassToRename;
        renameClassPanel.classList.remove("hidden");
        renameClassInput.focus();

        return;
      }

      // Handle three-dot action button
      const clickedButton = event.target.closest("button[data-class-name]");
      if (!clickedButton) return;

      const actionWrapper = clickedButton.parentElement;

      const menu =
        clickedButton.parentElement.querySelector(".class-action-menu");

      if (!menu) return;

      // Check whether this menu is already open
      const isMenuOpen = !menu.classList.contains("hidden");

      // Close all class action menus
      savedClassesContainer
        .querySelectorAll(".class-action-menu")
        .forEach((actionMenu) => {
          actionMenu.classList.add("hidden");
        });

      // Open the selected menu only if it was previously closed
      if (!isMenuOpen) {
        menu.classList.remove("hidden");
      }
    });
  }

  if (confirmDeleteClassBtn) {
    confirmDeleteClassBtn.addEventListener("click", () => {
      if (!selectedClassToDelete) return;

      const classToDelete = selectedClassToDelete;

      captureCurrentDayAssignment();

      const classesArr = getTeacherClasses();

      const updatedClassesArr = classesArr.filter((classGrade) => {
        return classGrade.toLowerCase() !== classToDelete.toLowerCase();
      });

      const weeklyLessonsArr = getWeeklyLessons();

      const lessonsToDeleteArr = weeklyLessonsArr.filter((lesson) => {
        return lesson.class?.toLowerCase() === classToDelete.toLowerCase();
      });

      const updatedWeeklyLessonsArr = weeklyLessonsArr.filter((lesson) => {
        return lesson.class?.toLowerCase() !== classToDelete.toLowerCase();
      });

      saveTeacherClasses(updatedClassesArr);

      saveWeeklyLessons(updatedWeeklyLessonsArr);

      Object.keys(dailyAssignments).forEach((day) => {
        Object.keys(dailyAssignments[day]).forEach((periodId) => {
          if (
            dailyAssignments[day][periodId]?.toLowerCase() ===
            classToDelete.toLowerCase()
          ) {
            delete dailyAssignments[day][periodId];
          }
        });

        updateUnsavedDayStatus(day);
      });

      // Refresh the interface
      renderSavedClasses();
      renderDailyPeriods();
      loadSelectedDayAssignment();
      refreshTimetableViews();

      // Close confirmation modal
      deleteClassModal.classList.add("hidden");

      selectedClassToDelete = null;

      console.log("Saved classes:", getTeacherClasses());
      console.log("Saved weekly lessons:", getWeeklyLessons());
      console.log("Daily assignments:", dailyAssignments);
      console.log("Unsaved days:", [...unsavedDays]);
    });
  }
  if (cancelRenameClassBtn) {
    cancelRenameClassBtn.addEventListener("click", () => {
      renameClassPanel.classList.add("hidden");

      selectedClassToRename = null;

      renameClassInput.value = "";

      renameClassFeedback.textContent = "";
      renameClassFeedback.classList.add("hidden");

      renameClassInput.classList.remove("border-red-500");
    });
  }

  if (cancelDeleteClassBtn) {
    cancelDeleteClassBtn.addEventListener("click", () => {
      deleteClassModal.classList.add("hidden");
      selectedClassToDelete = null;
    });
  }

  if (saveRenamedClassBtn) {
    saveRenamedClassBtn.addEventListener("click", () => {
      if (!selectedClassToRename) return;

      const newClassGrade = renameClassInput.value.trim();

      // Validate empty input
      if (!newClassGrade) {
        renameClassFeedback.textContent = "Enter a class name";
        renameClassFeedback.classList.remove("hidden");
        renameClassInput.classList.add("border-red-500");
        return;
      }

      const classesArr = getTeacherClasses();

      // Prevent duplicate class names
      const isDuplicate = classesArr.some((classGrade) => {
        const currentClass = classGrade.toLowerCase();

        return (
          currentClass === newClassGrade.toLowerCase() &&
          currentClass !== selectedClassToRename.toLowerCase()
        );
      });

      if (isDuplicate) {
        renameClassFeedback.textContent = "This class name already exists";
        renameClassFeedback.classList.remove("hidden");
        renameClassInput.classList.add("border-red-500");
        return;
      }

      // Find the original class
      const classIndex = classesArr.findIndex((classGrade) => {
        return classGrade.toLowerCase() === selectedClassToRename.toLowerCase();
      });

      if (classIndex === -1) {
        renameClassFeedback.textContent =
          "The original class could not be found";
        renameClassFeedback.classList.remove("hidden");
        return;
      }

      // Skip unchanged names
      if (classesArr[classIndex] === newClassGrade) {
        renameClassFeedback.textContent = "Enter a different class name";
        renameClassFeedback.classList.remove("hidden");
        return;
      }

      // Preserve unsaved selections on the current day
      captureCurrentDayAssignment();

      // Update the teacher's class list
      classesArr[classIndex] = newClassGrade;
      saveTeacherClasses(classesArr);

      // Update and save all matching weekly lessons
      const weeklyLessonsArr = getWeeklyLessons();

      const updatedWeeklyLessons = weeklyLessonsArr.map((lesson) => {
        if (
          lesson.class?.toLowerCase() === selectedClassToRename.toLowerCase()
        ) {
          return {
            ...lesson,
            class: newClassGrade,
          };
        }

        return lesson;
      });

      saveWeeklyLessons(updatedWeeklyLessons);

      // Synchronise in-memory daily assignments
      Object.keys(dailyAssignments).forEach((day) => {
        Object.keys(dailyAssignments[day]).forEach((periodId) => {
          if (
            dailyAssignments[day][periodId]?.toLowerCase() ===
            selectedClassToRename.toLowerCase()
          ) {
            dailyAssignments[day][periodId] = newClassGrade;
          }
        });
      });

      // Recalculate unsaved day status AFTER saving
      Object.keys(dailyAssignments).forEach((day) => {
        updateUnsavedDayStatus(day);
      });

      // 10. Refresh the interface
      renderSavedClasses();
      renderDailyPeriods();
      loadSelectedDayAssignment();
      refreshTimetableViews();

      // 11. Reset the rename form
      renameClassFeedback.classList.add("hidden");
      renameClassInput.classList.remove("border-red-500");
      renameClassPanel.classList.add("hidden");

      selectedClassToRename = null;
      renameClassInput.value = "";

      console.log("Class renamed successfully:", newClassGrade);
    });
  }

  if (manageClassesBtn) {
    manageClassesBtn.addEventListener("click", () => {
      renderSavedClasses();
      classManagementPanel.classList.remove("hidden");
    });
  }

  if (closeClassManagementBtn) {
    closeClassManagementBtn.addEventListener("click", () => {
      classManagementPanel.classList.add("hidden");
    });
  }

  // everry click on the page trigger a function
  document.addEventListener("click", (event) => {
    if (
      event.target.closest(".class-action-menu") ||
      event.target.closest(".class-action-trigger")
    ) {
      return;
    }

    document.querySelectorAll(".class-action-menu").forEach((menu) => {
      menu.classList.add("hidden");
    });
  });

  function renderSavedClasses() {
    const classesArr = getTeacherClasses();

    if (!savedClassesContainer) return;
    savedClassesContainer.replaceChildren();

    if (classesArr.length === 0) {
      const emptyMsg = document.createElement("p");

      emptyMsg.textContent = "No classes created yet.";
      emptyMsg.className = "py-4 text-center text-sm text-gray-500";

      savedClassesContainer.appendChild(emptyMsg);
      return;
    }

    classesArr.forEach((classGrade) => {
      const wrapper = document.createElement("div");
      wrapper.className =
        "flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3";

      const classEl = document.createElement("p");
      classEl.className = "text-sm text-gray-700";

      classEl.textContent = classGrade;

      const actionWrapper = document.createElement("div");
      actionWrapper.className = "relative";

      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className =
        "rounded-lg px-3 py-1 text-xl font-bold text-gray-500 hover:bg-gray-200 hover:text-gray-900";
      actionBtn.textContent = "⋮";
      actionBtn.classList.add("class-action-trigger");

      // when JS runs, it will create a custom attribute "data-class-name", after converting camelCase "className" to "kebab-case" data-class-name
      actionBtn.dataset.className = classGrade;
      actionBtn.setAttribute("aria-label", `action for ${classGrade}`);

      const menu = document.createElement("div");
      menu.className =
        "class-action-menu rounded hidden absolute right-0 top-full z-20 mt-2 w-36 border border-gray-200 bg-white p-1 shadow-lg";

      const renameClassBtn = document.createElement("button");
      renameClassBtn.type = "button";
      renameClassBtn.className =
        "rename-class-btn flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-100";
      renameClassBtn.dataset.className = classGrade;
      renameClassBtn.innerHTML = `<i class="fa-solid fa-pencil"></i>
      <span>Rename class</span>
      `;

      const deleteClassBtn = document.createElement("button");
      deleteClassBtn.type = "button";
      deleteClassBtn.className =
        "delete-class-btn flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-red-600 hover:bg-red-50";
      deleteClassBtn.dataset.className = classGrade;
      deleteClassBtn.innerHTML = `<i class="fa-solid fa-trash"></i>
      <span>Delete class</span>
      `;

      menu.append(renameClassBtn, deleteClassBtn);

      actionWrapper.append(actionBtn, menu);

      wrapper.append(classEl, actionWrapper);

      savedClassesContainer.appendChild(wrapper);
    });
  }

  if (backToDashboardBtn) {
    backToDashboardBtn.addEventListener("click", () => {
      if (unsavedDays.size > 0) {
        unsavedChangesModal.classList.remove("hidden");
        unsavedChangesModal.classList.add("flex");

        return;
      }

      closeTimetableConfigurationModal();
    });
  }

  if (stayOnTimetableBtn) {
    stayOnTimetableBtn.addEventListener("click", () => {
      unsavedChangesModal.classList.add("hidden");
      unsavedChangesModal.classList.remove("flex");
    });
  }

  let selectedDay = "Monday";

  const dailyAssignments = {
    Monday: {},
    Tuesday: {},
    Wednesday: {},
    Thursday: {},
    Friday: {},
  };

  const unsavedDays = new Set();

  function restoreSavedAssignments() {
    Object.keys(dailyAssignments).forEach((day) => {
      dailyAssignments[day] = {};
    });

    const savedLessonsArr = getWeeklyLessons();

    savedLessonsArr.forEach((lesson) => {
      const day = lesson.day;
      const periodId = lesson.periodId;
      const className = lesson.class;

      if (
        Object.hasOwn(dailyAssignments, day) &&
        periodId != null &&
        className
      ) {
        dailyAssignments[day][periodId] = className;
      }
    });

    unsavedDays.clear();
  }

  if (leaveWithoutSavingBtn) {
    leaveWithoutSavingBtn.addEventListener("click", () => {
      // Restore previously saved assignments
      restoreSavedAssignments();

      loadSelectedDayAssignment();

      unsavedChangesModal.classList.add("hidden");
      unsavedChangesModal.classList.remove("flex");

      closeTimetableConfigurationModal();
    });
  }

  function captureCurrentDayAssignment() {
    const dropdownArr = dailyTimetableContainer.querySelectorAll(
      "select[data-period-id]",
    );
    dailyAssignments[selectedDay] = {};

    dropdownArr.forEach((dropdown) => {
      const periodId = dropdown.dataset.periodId;

      const selectedClass = dropdown.value;

      if (selectedClass !== "" && selectedClass !== "add-new-class") {
        dailyAssignments[selectedDay][periodId] = selectedClass;
      }
    });
  }

  function updateUnsavedDayStatus(day) {
    const savedDayAssignment = {};

    const savedLessonsArr = getWeeklyLessons();

    savedLessonsArr.forEach((lesson) => {
      if (lesson.day === day) {
        savedDayAssignment[lesson.periodId] = lesson.class;
      }
    });

    const currentDayAssignment = dailyAssignments[day];

    const currentPeriodIds = Object.keys(currentDayAssignment);
    const savedPeriodIds = Object.keys(savedDayAssignment);

    const hasChanges =
      currentPeriodIds.length !== savedPeriodIds.length ||
      currentPeriodIds.some((periodId) => {
        return currentDayAssignment[periodId] !== savedDayAssignment[periodId];
      });

    if (hasChanges) {
      unsavedDays.add(day);
    } else {
      unsavedDays.delete(day);
    }
  }

  function refreshDailyCount() {
    const dropdownArr = dailyTimetableContainer.querySelectorAll(
      "select[data-period-id]",
    );

    const assignedCount = updateDailyCountLesson(dropdownArr);

    if (dailyLessonCount) {
      dailyLessonCount.textContent = `${assignedCount < 1 ? "No" : assignedCount} class${assignedCount > 1 ? "es" : ""} assigned`;

      dailyLessonCount.classList.toggle("text-green-700", assignedCount > 0);

      dailyLessonCount.classList.toggle("text-gray-500", assignedCount === 0);

      dailyLessonCount.classList.toggle("bg-green-50", assignedCount > 0);

      dailyLessonCount.classList.toggle("bg-gray-100", assignedCount === 0);
    }
  }

  function loadSelectedDayAssignment() {
    const dropdownArr = dailyTimetableContainer.querySelectorAll(
      "select[data-period-id]",
    );

    dropdownArr.forEach((dropdown) => {
      const periodId = dropdown.dataset.periodId;

      const selectedClass = dailyAssignments[selectedDay][periodId] ?? "";
      dropdown.value = selectedClass;

      updateDropdownAppearance(dropdown);
    });
    refreshDailyCount();
  }

  function clearDailySaveFeedback() {
    if (!dailySaveFeedback) return;

    dailySaveFeedback.textContent = "";
    dailySaveFeedback.classList.add("hidden");
  }

  if (weekdayNavigation) {
    weekdayNavigation.addEventListener("click", (event) => {
      const clickedButton = event.target.closest("button[data-day]");

      if (!clickedButton) return;

      clearDailySaveFeedback();

      captureCurrentDayAssignment();

      selectedDay = clickedButton.dataset.day;

      loadSelectedDayAssignment();

      selectedDayHeading.textContent = `${selectedDay}'s Lessons`;

      saveDailyTimetableBtn.textContent = `Save ${selectedDay}'s TimeTable`;

      const dayButtons = weekdayNavigation.querySelectorAll("button[data-day]");

      dayButtons.forEach((button) => {
        const isActive = button.dataset.day === selectedDay;
        button.setAttribute("aria-pressed", isActive ? "true" : "false");

        button.classList.toggle("bg-gray-800", isActive);
        button.classList.toggle("text-white", isActive);

        button.classList.toggle("bg-gray-100", !isActive);
        button.classList.toggle("text-gray-600", !isActive);
      });
    });
  }

  const dailyTimetableContainer = document.getElementById(
    "dailyTimetableContainer",
  );

  const classCreationPanel = document.getElementById("classCreationPanel");
  const newClassInput = document.getElementById("newClassInput");

  let selectedPeriodId = null;

  if (!dailyTimetableContainer || !classCreationPanel || !newClassInput) {
    return;
  }

  dailyTimetableContainer.addEventListener("change", (event) => {
    const clickedDropdown = event.target.closest("select[data-period-id]");

    if (!clickedDropdown) return;

    clearDailySaveFeedback();

    if (clickedDropdown.value === "add-new-class") {
      selectedPeriodId = clickedDropdown.dataset.periodId;

      clickedDropdown.value = "";

      updateDropdownAppearance(clickedDropdown);

      classCreationPanel.classList.remove("hidden");

      newClassInput.focus();

      return;
    }

    captureCurrentDayAssignment();

    updateUnsavedDayStatus(selectedDay);

    console.log("Unsaved weekdays:", [...unsavedDays]);

    updateDropdownAppearance(clickedDropdown);

    refreshDailyCount();
  });

  const cancelNewClassBtn = document.getElementById("cancelNewClassBtn");
  if (cancelNewClassBtn) {
    cancelNewClassBtn.addEventListener("click", () => {
      classCreationPanel.classList.add("hidden");

      newClassInput.value = "";
      newClassInput.classList.remove("border-red-500");

      classCreationFeedback.textContent = "";
      classCreationFeedback.classList.add("hidden");

      selectedPeriodId = null;
    });
  }

  const saveNewClassBtn = document.getElementById("saveNewClassBtn");
  const classCreationFeedback = document.getElementById(
    "classCreationFeedback",
  );

  if (saveNewClassBtn) {
    saveNewClassBtn.addEventListener("click", () => {
      const newClassName = newClassInput.value.trim();

      if (!newClassName) {
        classCreationFeedback.textContent = "Please enter a class name.";

        classCreationFeedback.classList.remove("hidden");

        newClassInput.classList.add("border-red-500");

        return;
      }

      const classesArr = getTeacherClasses();

      const isDuplicate = classesArr.some((existingClass) => {
        return (
          existingClass.trim().toLowerCase() === newClassName.toLowerCase()
        );
      });

      if (isDuplicate) {
        classCreationFeedback.textContent =
          "This class has already been added.";

        classCreationFeedback.classList.remove("hidden");

        newClassInput.classList.add("border-red-500");

        return;
      }

      classesArr.push(newClassName);

      saveTeacherClasses(classesArr);

      const allPeriodDropdowns = dailyTimetableContainer.querySelectorAll(
        "select[data-period-id]",
      );
      allPeriodDropdowns.forEach((dropdown) => {
        const option = document.createElement("option");

        option.value = newClassName;
        option.textContent = newClassName;

        const addNewClassOption = dropdown.querySelector(
          'option[value="add-new-class"]',
        );

        dropdown.insertBefore(option, addNewClassOption);

        if (dropdown.dataset.periodId === selectedPeriodId) {
          dropdown.value = newClassName;

          updateDropdownAppearance(dropdown);
        }
      });
      captureCurrentDayAssignment();

      updateUnsavedDayStatus(selectedDay);

      refreshDailyCount();

      classCreationPanel.classList.add("hidden");

      newClassInput.value = "";

      classCreationFeedback.classList.add("hidden");

      selectedPeriodId = null;

      newClassInput.classList.remove("border-red-500");

      console.log("Saved classes:", getTeacherClasses());
      console.log("Unsaved weekdays:", [...unsavedDays]);
    });
  }

  if (saveDailyTimetableBtn) {
    saveDailyTimetableBtn.addEventListener("click", () => {
      captureCurrentDayAssignment();

      const savedLessonsArr = getWeeklyLessons();

      const otherDaysLessonsArr = savedLessonsArr.filter((lesson) => {
        return lesson.day !== selectedDay;
      });

      const teacherProfile = getTeacherProfile();

      const dayAssignment = dailyAssignments[selectedDay];

      if (Object.keys(dayAssignment).length > 0 && !teacherProfile?.subject) {
        alert("Please complete your teacher profile before saving.");
        return;
      }

      const newDayArr = [];

      Object.entries(dayAssignment).forEach((assignment) => {
        const [periodId, className] = assignment;

        const selectedPeriod = schoolPeriods.find((period) => {
          return period.id === Number(periodId);
        });

        if (!selectedPeriod) return;

        const lessonRecord = {
          subject: teacherProfile.subject,
          class: className,
          day: selectedDay,
          periodId: selectedPeriod.id,
          startTime: selectedPeriod.startTime,
          endTime: selectedPeriod.endTime,
        };

        newDayArr.push(lessonRecord);
      });

      refreshDailyCount();

      const updatedWeeklyLessons = [...otherDaysLessonsArr, ...newDayArr];

      saveWeeklyLessons(updatedWeeklyLessons);

      refreshTimetableViews();

      unsavedDays.delete(selectedDay);
      console.log(unsavedDays);

      if (dailySaveFeedback) {
        dailySaveFeedback.textContent = `${selectedDay}'s timetable has been saved successfully!`;

        dailySaveFeedback.classList.remove("hidden");
      }
    });
  }

  restoreSavedAssignments();

  renderDailyPeriods();

  loadSelectedDayAssignment();
}

export function renderDailyPeriods() {
  const dailyTimetableContainer = document.getElementById(
    "dailyTimetableContainer",
  );

  if (!dailyTimetableContainer) return;
  dailyTimetableContainer.replaceChildren();

  const classesArr = getTeacherClasses();

  schoolPeriods.forEach((period) => {
    if (period.type === "break") {
      const breakWrapper = document.createElement("div");
      breakWrapper.className =
        "flex items-center justify-between gap-3 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-4";

      const breakLabel = document.createElement("p");

      breakLabel.className =
        "inline-flex w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700";
      breakLabel.textContent = period.label;

      const breakTime = document.createElement("span");
      breakTime.className = "text-xs text-gray-600 whitespace-nowrap";
      breakTime.textContent = `${period.startTime} - ${period.endTime}`;

      breakWrapper.append(breakLabel, breakTime);

      return dailyTimetableContainer.appendChild(breakWrapper);
    }

    const periodCard = document.createElement("div");
    periodCard.className =
      "rounded-xl border border-gray-200 bg-white p-3 space-y-3 shadow-sm";

    const periodMeta = document.createElement("div");
    periodMeta.className = "flex items-center justify-between gap-3";

    const periodEl = document.createElement("p");
    periodEl.className = "text-sm font-semibold text-gray-700";
    periodEl.textContent = period.label;

    const timeEl = document.createElement("span");
    timeEl.className = "text-xs text-gray-500 whitespace-nowrap";
    timeEl.textContent = `${period.startTime} - ${period.endTime}`;

    const classSelect = document.createElement("select");
    classSelect.className =
      "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-600 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100";

    classSelect.dataset.periodId = period.id;

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "Select or clear class";

    defaultOption.selected = true;

    periodMeta.append(periodEl, timeEl);

    classSelect.appendChild(defaultOption);

    periodCard.append(periodMeta, classSelect);

    classesArr.forEach((classGrade) => {
      const optionElforClass = document.createElement("option");
      optionElforClass.value = classGrade;
      optionElforClass.textContent = classGrade;

      classSelect.appendChild(optionElforClass);
    });

    const lastOptionEl = document.createElement("option");
    lastOptionEl.value = "add-new-class";
    lastOptionEl.textContent = "+ Add New Class";

    classSelect.appendChild(lastOptionEl);

    if (period.breakFor) {
      const breakLabel = document.createElement("p");
      breakLabel.className =
        "inline-flex w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700";

      breakLabel.textContent =
        period.breakFor === "junior" ? "Junior on Break" : "Senior on Break";

      periodCard.appendChild(breakLabel);
    }

    dailyTimetableContainer.appendChild(periodCard);
  });
}
