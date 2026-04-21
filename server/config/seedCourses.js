const Course = require("../models/Course");

const defaultCourses = [
  {
    title: "AngularJS Fundamentals",
    category: "Frontend",
    instructor: "Anita Sharma",
    description: "Build dynamic single-page applications with AngularJS directives, services, and routing concepts.",
    durationWeeks: 6,
    level: "Beginner",
    tags: ["AngularJS", "SPA", "JavaScript"],
    lessons: [
      { title: "Understanding Modules and Controllers" },
      { title: "Working with Directives and Templates" },
      { title: "Consuming REST APIs with $http" }
    ]
  },
  {
    title: "Express API Engineering",
    category: "Backend",
    instructor: "Rahul Mehta",
    description: "Design and implement maintainable Express APIs with middleware, validation, and resource routing.",
    durationWeeks: 8,
    level: "Intermediate",
    tags: ["Express", "Node.js", "REST"],
    lessons: [
      { title: "Express Application Structure" },
      { title: "Middleware and Error Handling" },
      { title: "Designing Resource APIs" }
    ]
  },
  {
    title: "MongoDB for Application Developers",
    category: "Database",
    instructor: "Sara Khan",
    description: "Model course and user data in MongoDB with Mongoose schemas, relations, and aggregation.",
    durationWeeks: 5,
    level: "Intermediate",
    tags: ["MongoDB", "Mongoose", "Database"],
    lessons: [
      { title: "Schema Design Basics" },
      { title: "Model Relationships with References" },
      { title: "Aggregating Operational Insights" }
    ]
  }
];

async function seedCourses() {
  const existingCount = await Course.countDocuments();
  if (existingCount === 0) {
    await Course.insertMany(defaultCourses);
    console.log("Seeded default courses");
  }
}

module.exports = seedCourses;
