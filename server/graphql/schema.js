const {
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
  GraphQLList,
  GraphQLNonNull,
  GraphQLID,
  GraphQLInt,
  GraphQLFloat
} = require("graphql");

const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const LessonType = new GraphQLObjectType({
  name: "Lesson",
  fields: () => ({
    title: { type: GraphQLString }
  })
});

const CourseType = new GraphQLObjectType({
  name: "Course",
  fields: () => ({
    id: { type: GraphQLID },
    title: { type: GraphQLString },
    category: { type: GraphQLString },
    instructor: { type: GraphQLString },
    description: { type: GraphQLString },
    durationWeeks: { type: GraphQLInt },
    level: { type: GraphQLString },
    tags: { type: new GraphQLList(GraphQLString) },
    lessons: { type: new GraphQLList(LessonType) }
  })
});

const EnrollmentType = new GraphQLObjectType({
  name: "Enrollment",
  fields: () => ({
    id: { type: GraphQLID },
    studentName: { type: GraphQLString },
    email: { type: GraphQLString },
    progress: { type: GraphQLFloat },
    completedLessons: { type: GraphQLInt },
    status: { type: GraphQLString },
    course: {
      type: CourseType,
      resolve(parent) {
        return Course.findById(parent.course);
      }
    }
  })
});

const OverviewType = new GraphQLObjectType({
  name: "Overview",
  fields: () => ({
    totalCourses: { type: GraphQLInt },
    totalEnrollments: { type: GraphQLInt },
    completedEnrollments: { type: GraphQLInt },
    activeLearners: { type: GraphQLInt }
  })
});

const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    courses: {
      type: new GraphQLList(CourseType),
      resolve() {
        return Course.find().sort({ createdAt: -1 });
      }
    },
    enrollments: {
      type: new GraphQLList(EnrollmentType),
      resolve() {
        return Enrollment.find().sort({ updatedAt: -1 });
      }
    },
    overview: {
      type: OverviewType,
      async resolve() {
        const [totalCourses, totalEnrollments, completedEnrollments, activeLearners] = await Promise.all([
          Course.countDocuments(),
          Enrollment.countDocuments(),
          Enrollment.countDocuments({ status: "completed" }),
          Enrollment.countDocuments({ status: "in-progress" })
        ]);

        return { totalCourses, totalEnrollments, completedEnrollments, activeLearners };
      }
    }
  }
});

const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    createCourse: {
      type: CourseType,
      args: {
        title: { type: new GraphQLNonNull(GraphQLString) },
        category: { type: new GraphQLNonNull(GraphQLString) },
        instructor: { type: new GraphQLNonNull(GraphQLString) },
        description: { type: new GraphQLNonNull(GraphQLString) },
        durationWeeks: { type: new GraphQLNonNull(GraphQLInt) },
        level: { type: new GraphQLNonNull(GraphQLString) }
      },
      resolve(parent, args) {
        return Course.create({
          ...args,
          tags: [],
          lessons: []
        });
      }
    },
    enrollStudent: {
      type: EnrollmentType,
      args: {
        studentName: { type: new GraphQLNonNull(GraphQLString) },
        email: { type: new GraphQLNonNull(GraphQLString) },
        courseId: { type: new GraphQLNonNull(GraphQLID) }
      },
      async resolve(parent, args) {
        return Enrollment.create({
          studentName: args.studentName,
          email: args.email,
          course: args.courseId
        });
      }
    },
    updateProgress: {
      type: EnrollmentType,
      args: {
        enrollmentId: { type: new GraphQLNonNull(GraphQLID) },
        progress: { type: new GraphQLNonNull(GraphQLFloat) },
        completedLessons: { type: new GraphQLNonNull(GraphQLInt) }
      },
      async resolve(parent, args) {
        const enrollment = await Enrollment.findById(args.enrollmentId);
        if (!enrollment) {
          throw new Error("Enrollment not found.");
        }

        enrollment.progress = args.progress;
        enrollment.completedLessons = args.completedLessons;
        enrollment.lastAccessedAt = new Date();
        enrollment.status = args.progress >= 100 ? "completed" : args.progress > 0 ? "in-progress" : "enrolled";

        await enrollment.save();
        return enrollment;
      }
    }
  }
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation
});
