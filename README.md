# Online Course Management System

An Online Course Management System built with AngularJS, Express, MongoDB, and GraphQL. The application allows administrators to create courses, enroll learners, manage progress, and inspect summary data through both REST and GraphQL APIs.

## Features

- Course creation with tags and lesson metadata
- Learner enrollment with duplicate-enrollment protection
- Progress tracking with enrollment status updates
- REST endpoints for course and enrollment operations
- GraphQL endpoint for flexible dashboard queries and mutations
- AngularJS forms with client-side validation feedback

## Tech Stack

- AngularJS for the frontend
- Express for the backend API
- MongoDB with Mongoose for persistence
- GraphQL via `express-graphql`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create an environment file:

```bash
copy .env.example .env
```

3. Start MongoDB locally, then run the app:

```bash
npm start
```

4. Open:

- `http://localhost:4000` for the frontend
- `http://localhost:4000/graphql` for GraphiQL

## REST API

- `GET /api/courses`
- `POST /api/courses`
- `GET /api/enrollments`
- `POST /api/enrollments`
- `PATCH /api/enrollments/:id/progress`
- `GET /api/enrollments/stats/overview`

## GraphQL Example

```graphql
query {
  overview {
    totalCourses
    totalEnrollments
    completedEnrollments
    activeLearners
  }
  courses {
    id
    title
    level
  }
}
```
