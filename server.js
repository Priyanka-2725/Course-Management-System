require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const { graphqlHTTP } = require("express-graphql");

const connectDB = require("./server/config/db");
const courseRoutes = require("./server/routes/courseRoutes");
const enrollmentRoutes = require("./server/routes/enrollmentRoutes");
const schema = require("./server/graphql/schema");
const seedCourses = require("./server/config/seedCourses");

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    graphiql: true
  })
);

app.use(express.static(path.join(__dirname, "client")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Course Management API is running." });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "client", "index.html"));
});

async function startServer() {
  try {
    await connectDB();
    await seedCourses();

    app.listen(port, () => {
      console.log(`Server listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
}

startServer();
