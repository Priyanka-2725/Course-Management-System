(function () {
  "use strict";

  angular
    .module("courseApp", [])
    .factory("apiService", [
      "$http",
      function ($http) {
        return {
          getCourses: function () {
            return $http.get("/api/courses");
          },
          createCourse: function (payload) {
            return $http.post("/api/courses", payload);
          },
          getEnrollments: function () {
            return $http.get("/api/enrollments");
          },
          createEnrollment: function (payload) {
            return $http.post("/api/enrollments", payload);
          },
          updateProgress: function (id, payload) {
            return $http.patch("/api/enrollments/" + id + "/progress", payload);
          },
          getOverview: function () {
            return $http.get("/api/enrollments/stats/overview");
          },
          getGraphQLOverview: function () {
            return $http.post("/graphql", {
              query: "{ overview { totalCourses totalEnrollments completedEnrollments activeLearners } courses { id title level } }"
            });
          }
        };
      }
    ])
    .controller("CourseController", [
      "$timeout",
      "apiService",
      function ($timeout, apiService) {
        var vm = this;

        vm.courses = [];
        vm.enrollments = [];
        vm.overview = {};
        vm.graphqlPreview = {};
        vm.loading = {
          course: false,
          enrollment: false
        };
        vm.message = { text: "", type: "" };
        vm.course = {};
        vm.enrollment = {};

        vm.loadDashboard = function () {
          apiService.getCourses().then(function (response) {
            vm.courses = response.data;
          });

          apiService.getEnrollments().then(function (response) {
            vm.enrollments = response.data.map(function (item) {
              item.progressDraft = item.progress;
              item.completedLessonsDraft = item.completedLessons;
              return item;
            });
          });

          apiService.getOverview().then(function (response) {
            vm.overview = response.data;
          });

          apiService.getGraphQLOverview().then(function (response) {
            vm.graphqlPreview = response.data.data;
          });
        };

        vm.createCourse = function (form) {
          if (form.$invalid) {
            vm.notify("Fix the course form validation errors.", "error");
            return;
          }

          vm.loading.course = true;

          apiService
            .createCourse({
              title: vm.course.title,
              category: vm.course.category,
              instructor: vm.course.instructor,
              description: vm.course.description,
              durationWeeks: vm.course.durationWeeks,
              level: vm.course.level,
              tags: splitByComma(vm.course.tagsInput),
              lessons: splitByLine(vm.course.lessonsInput).map(function (title) {
                return { title: title };
              })
            })
            .then(function () {
              vm.course = {};
              form.$setPristine();
              form.$setUntouched();
              vm.notify("Course created successfully.");
              vm.loadDashboard();
            })
            .catch(function (error) {
              vm.notify(readError(error, "Unable to create course."), "error");
            })
            .finally(function () {
              vm.loading.course = false;
            });
        };

        vm.createEnrollment = function (form) {
          if (form.$invalid) {
            vm.notify("Fix the enrollment form validation errors.", "error");
            return;
          }

          vm.loading.enrollment = true;

          apiService
            .createEnrollment(vm.enrollment)
            .then(function () {
              vm.enrollment = {};
              form.$setPristine();
              form.$setUntouched();
              vm.notify("Learner enrolled successfully.");
              vm.loadDashboard();
            })
            .catch(function (error) {
              vm.notify(readError(error, "Unable to enroll learner."), "error");
            })
            .finally(function () {
              vm.loading.enrollment = false;
            });
        };

        vm.updateProgress = function (item) {
          var progress = Number(item.progressDraft);
          var completedLessons = Number(item.completedLessonsDraft);

          if (isNaN(progress) || progress < 0 || progress > 100) {
            vm.notify("Progress must be between 0 and 100.", "error");
            return;
          }

          if (isNaN(completedLessons) || completedLessons < 0) {
            vm.notify("Completed lessons cannot be negative.", "error");
            return;
          }

          apiService
            .updateProgress(item._id, {
              progress: progress,
              completedLessons: completedLessons
            })
            .then(function () {
              vm.notify("Progress updated.");
              vm.loadDashboard();
            })
            .catch(function (error) {
              vm.notify(readError(error, "Unable to update progress."), "error");
            });
        };

        vm.notify = function (text, type) {
          vm.message = { text: text, type: type || "success" };
          $timeout.cancel(vm.messageTimer);
          vm.messageTimer = $timeout(function () {
            vm.message = { text: "", type: "" };
          }, 2500);
        };

        function splitByComma(value) {
          if (!value) {
            return [];
          }

          return value
            .split(",")
            .map(function (item) {
              return item.trim();
            })
            .filter(Boolean);
        }

        function splitByLine(value) {
          if (!value) {
            return [];
          }

          return value
            .split("\n")
            .map(function (item) {
              return item.trim();
            })
            .filter(Boolean);
        }

        function readError(error, fallback) {
          return (error.data && (error.data.message || error.data.details)) || fallback;
        }

        vm.loadDashboard();
      }
    ]);
})();
