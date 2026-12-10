# Crystal People Lite

A lightweight employee performance management application built for monthly performance check-ins. Managers can review employees, assign scores and provide feedback. Employees can view their personal review history and receive AI-generated performance insights.

**Live Application:** https://crystal-people-lite-xi.vercel.app
**GitHub Repository:** https://github.com/its-ankita2004/4.-crystal-people-lite

## Features

### Manager Dashboard
- View the employee directory.
- View total, reviewed and pending employee counts for a selected month.
- Submit monthly performance reviews.
- Rate employees from 1 to 5 across three categories:
  - Output Quality
  - Attendance
  - Teamwork
- Add written manager feedback.
- Log out securely.

### Employee Dashboard
- View personal performance information.
- View monthly scores and manager feedback in a timeline.
- Generate AI-powered performance insights.
- Receive performance summaries, strengths, improvement areas and suggested actions.
- Log out securely.

### AI Performance Insights
The application integrates the Gemini API to analyze actual monthly review records retrieved from Supabase.

The AI feature:
- Summarizes available performance review data.
- Identifies strengths based on scores and manager comments.
- Highlights areas where improvement may be useful.
- Suggests practical actions for the next review period.
- Describes performance trends when sufficient monthly history is available.

The AI uses the employee's saved review data rather than fixed responses. It does not modify official scores or make hiring, promotion or termination decisions.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| JavaScript | Application programming language |
| React | User interface |
| Supabase PostgreSQL | Database |
| Gemini API | AI-generated performance insights |
| React Markdown | Formatting AI-generated responses |
| CSS | Application styling |
| Git and GitHub | Version control and source code hosting |
| Vercel | Application deployment |

## Application Architecture

The application follows a simple client-server architecture.

1. The user interacts with the Next.js frontend.
2. The frontend sends requests to Next.js API routes.
3. The backend validates the user's session and role.
4. Supabase stores employee and monthly review data.
5. For AI insights, the backend retrieves the employee's review history and sends the relevant data to Gemini.
6. Gemini returns an analysis that is displayed on the employee dashboard.

## Database Design

The application uses Supabase PostgreSQL.

### Employees
Stores employee information, including employee ID, name and email.

### Monthly Reviews
Stores monthly performance reviews, including:
- Employee reference
- Review month
- Output Quality score
- Attendance score
- Teamwork score
- Manager comment
- Review creation timestamp

The database schema is available in `supabase/schema.sql`.

## API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/login` | Validate demo credentials and create a session |
| POST | `/api/logout` | Clear the session cookie |
| GET | `/api/manager/employees?month=YYYY-MM` | Retrieve employees and monthly review status |
| POST | `/api/manager/reviews` | Submit a monthly performance review |
| GET | `/api/employee/reviews` | Retrieve the logged-in employee's reviews |
| POST | `/api/employee/ai-insight` | Generate AI performance insights |

## Demo Login Credentials

The project includes hardcoded demo accounts for assessment and demonstration purposes.

**Manager**

- Email: `manager@crystalpeople.com`
- Password: `Manager@123`

**Employees**

- Email: `employee01@crystalpeople.com` through `employee20@crystalpeople.com`
- Password: `Employee@123`

These are demonstration credentials, not production-grade authentication credentials.

## Local Setup

### Prerequisites

- Node.js and npm
- A Supabase project
- A Gemini API key
- Git

### 1. Clone the repository

```bash
git clone https://github.com/its-ankita2004/4.-crystal-people-lite.git
cd 4.-crystal-people-lite
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Use the following variables:

```env
SESSION_SECRET=your_random_session_secret

SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key

GEMINI_API_KEY=your_gemini_api_key
```

Use your own credentials. Never commit `.env.local` or expose secret keys in frontend code.

### 4. Set up the database

1. Open your Supabase project.
2. Navigate to the SQL Editor.
3. Execute the SQL statements from `supabase/schema.sql`.
4. Ensure the required demo employee records are present in the `employees` table.

### 5. Run the development server

```bash
npm run dev
```

Open:

http://localhost:3000

## Deployment

The application is hosted on Vercel and connected to the GitHub repository.

Production environment variables must be configured in the Vercel project settings:

- `SESSION_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `GEMINI_API_KEY`

New commits pushed to the `main` branch trigger a deployment through the connected Vercel project.

**Live URL:** https://crystal-people-lite-xi.vercel.app

## Security Notes

- Demo sessions use a signed HTTP-only cookie.
- The session expires after eight hours.
- Backend API routes validate user sessions and roles.
- Supabase and Gemini credentials are kept in server-side environment variables.
- `.env.local` is excluded from Git using `.gitignore`.
- Demo credentials are intended only for assessment and demonstration.

## Future Improvements

- Implement production-grade authentication and password management.
- Add stronger database-level access policies.
- Introduce server-side AI request limits and response caching.
- Improve automated testing and error monitoring.
- Add richer performance analytics and visual trend charts.
- Support more detailed manager feedback assistance.

## Project Purpose

Crystal People Lite was developed as a hiring assignment for demonstrating full-stack application development, database integration, role-based workflows and meaningful use of a free AI API.

The AI feature was selected to transform stored numerical performance reviews and manager comments into understandable summaries and practical improvement guidance.# Crystal People Lite

A lightweight employee performance management application built for monthly performance check-ins. Managers can review employees, assign scores and provide feedback. Employees can view their personal review history and receive AI-generated performance insights.

**Live Application:** https://crystal-people-lite-xi.vercel.app
**GitHub Repository:** https://github.com/its-ankita2004/4.-crystal-people-lite

## Features

### Manager Dashboard
- View the employee directory.
- View total, reviewed and pending employee counts for a selected month.
- Submit monthly performance reviews.
- Rate employees from 1 to 5 across three categories:
  - Output Quality
  - Attendance
  - Teamwork
- Add written manager feedback.
- Log out securely.

### Employee Dashboard
- View personal performance information.
- View monthly scores and manager feedback in a timeline.
- Generate AI-powered performance insights.
- Receive performance summaries, strengths, improvement areas and suggested actions.
- Log out securely.

### AI Performance Insights
The application integrates the Gemini API to analyze actual monthly review records retrieved from Supabase.

The AI feature:
- Summarizes available performance review data.
- Identifies strengths based on scores and manager comments.
- Highlights areas where improvement may be useful.
- Suggests practical actions for the next review period.
- Describes performance trends when sufficient monthly history is available.

The AI uses the employee's saved review data rather than fixed responses. It does not modify official scores or make hiring, promotion or termination decisions.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| JavaScript | Application programming language |
| React | User interface |
| Supabase PostgreSQL | Database |
| Gemini API | AI-generated performance insights |
| React Markdown | Formatting AI-generated responses |
| CSS | Application styling |
| Git and GitHub | Version control and source code hosting |
| Vercel | Application deployment |

## Application Architecture

The application follows a simple client-server architecture.

1. The user interacts with the Next.js frontend.
2. The frontend sends requests to Next.js API routes.
3. The backend validates the user's session and role.
4. Supabase stores employee and monthly review data.
5. For AI insights, the backend retrieves the employee's review history and sends the relevant data to Gemini.
6. Gemini returns an analysis that is displayed on the employee dashboard.

## Database Design

The application uses Supabase PostgreSQL.

### Employees
Stores employee information, including employee ID, name and email.

### Monthly Reviews
Stores monthly performance reviews, including:
- Employee reference
- Review month
- Output Quality score
- Attendance score
- Teamwork score
- Manager comment
- Review creation timestamp

The database schema is available in `supabase/schema.sql`.

## API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/login` | Validate demo credentials and create a session |
| POST | `/api/logout` | Clear the session cookie |
| GET | `/api/manager/employees?month=YYYY-MM` | Retrieve employees and monthly review status |
| POST | `/api/manager/reviews` | Submit a monthly performance review |
| GET | `/api/employee/reviews` | Retrieve the logged-in employee's reviews |
| POST | `/api/employee/ai-insight` | Generate AI performance insights |

## Demo Login Credentials

The project includes hardcoded demo accounts for assessment and demonstration purposes.

**Manager**

- Email: `manager@crystalpeople.com`
- Password: `Manager@123`

**Employees**

- Email: `employee01@crystalpeople.com` through `employee20@crystalpeople.com`
- Password: `Employee@123`

These are demonstration credentials, not production-grade authentication credentials.

## Local Setup

### Prerequisites

- Node.js and npm
- A Supabase project
- A Gemini API key
- Git

### 1. Clone the repository

```bash
git clone https://github.com/its-ankita2004/4.-crystal-people-lite.git
cd 4.-crystal-people-lite
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Use the following variables:

```env
SESSION_SECRET=your_random_session_secret

SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key

GEMINI_API_KEY=your_gemini_api_key
```

Use your own credentials. Never commit `.env.local` or expose secret keys in frontend code.

### 4. Set up the database

1. Open your Supabase project.
2. Navigate to the SQL Editor.
3. Execute the SQL statements from `supabase/schema.sql`.
4. Ensure the required demo employee records are present in the `employees` table.

### 5. Run the development server

```bash
npm run dev
```

Open:

http://localhost:3000

## Deployment

The application is hosted on Vercel and connected to the GitHub repository.

Production environment variables must be configured in the Vercel project settings:

- `SESSION_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `GEMINI_API_KEY`

New commits pushed to the `main` branch trigger a deployment through the connected Vercel project.

**Live URL:** https://crystal-people-lite-xi.vercel.app

## Security Notes

- Demo sessions use a signed HTTP-only cookie.
- The session expires after eight hours.
- Backend API routes validate user sessions and roles.
- Supabase and Gemini credentials are kept in server-side environment variables.
- `.env.local` is excluded from Git using `.gitignore`.
- Demo credentials are intended only for assessment and demonstration.

## Future Improvements

- Implement production-grade authentication and password management.
- Add stronger database-level access policies.
- Introduce server-side AI request limits and response caching.
- Improve automated testing and error monitoring.
- Add richer performance analytics and visual trend charts.
- Support more detailed manager feedback assistance.

## Project Purpose

Crystal People Lite was developed as a hiring assignment for demonstrating full-stack application development, database integration, role-based workflows and meaningful use of a free AI API.

The AI feature was selected to transform stored numerical performance reviews and manager comments into understandable summaries and practical improvement guidance.