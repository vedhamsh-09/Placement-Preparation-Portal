# Placement Preparation Portal — TODO

Acceptance clauses below are preserved from the user-provided master specification and grouped into independently deliverable outcomes. Each item remains open until all of its criteria are met. Credit-conscious sequencing is described in `plan.md`; gated third-party services must be reported honestly, never mocked.

## Current release evidence

The working release includes Manus OAuth/session handling; account-scoped profiles, goals, self-reported sessions, roadmap progress, resource bookmarks/completions, notes, practice attempts, feedback, eight editorial course curricula available for student enrollment and per-student lesson progress, company-filterable practice, and global search; analytics from saved records; a language/topic Coding hub with external LeetCode/CodeChef links; theme/export settings; and role-checked resource/feedback administration. Editorial content is 14 careers, 14 resources, 8 courses and 20 practice questions; the seed creates no student activity or enrollment. The current TiDB Overview/Analytics read-only router check succeeds. The additive migration is applied. Final `pnpm check`, `pnpm test` (6 tests), `pnpm build`, `/api/health`, and the synchronized 16-route manifest have passed.

The larger master criteria below are still open where their full acceptance clauses are not implemented. Notable remaining items include in-app code execution and submissions, timed tests, resume and full interview/company modules, general placement-roadmap customization, file uploads, comprehensive admin CRUD, expanded gamification/notifications, provider configuration and first-owner admin identity setup.

## User-requested follow-up (2026-11-20)

- [x] Repair Overview's saved-study-date query and verify Overview plus Progress Analytics with the managed TiDB database. The previous unqualified `DATE_FORMAT` grouping expression produced an `ONLY_FULL_GROUP_BY` failure; using one fully-qualified expression consistently in `SELECT`, `GROUP BY`, and `ORDER BY` fixes it. A read-only router smoke test returned the real Overview and Analytics results successfully.
- [x] Add My Courses with an editorial course catalog, explicit student enrollment, individually persisted lesson completions, and account-derived enrolled/in-progress/completed/lesson/progress metrics. Never seed fake enrollments. Read-only managed-DB checks returned 8 courses and 0 diagnostic-account enrollments; course mutations validate ownership server-side. Authenticated enrollment/lesson writes still need an owner account acceptance pass.
- [x] Add company-selectable, original placement-style practice questions; identify them as editorial examples rather than official or current employer exam questions. Save question attempts to the student account as the existing practice flow does. The managed DB smoke check returned six company filters and two Amazon-tagged examples without returning an answer key.
- [x] Add a language-selectable Coding workspace that provides focused topic guidance and direct links to the official LeetCode/CodeChef practice pages. Do not claim in-app code execution, submissions, or acceptance; no paid/shared code runner is in scope. External official practice destinations were checked and saved in `plan.md`.
- [x] Add both new workspace routes and responsive navigation; smoke-test logged-out gating and the authenticated query/page flows where the project environment permits. `/api/health`, the 16-route manifest and read-only typed router queries were checked. The hosted Preview cannot exercise writes without a real signed-in student; preserve that limitation in the handoff.

## [ ] Visual identity, landing page, and UX quality

# 1. WEBSITE DESIGN AND VISUAL IDENTITY

## Theme
Create a premium futuristic educational platform with a dark cinematic design.

Design inspiration:
- Apple-level premium UI
- Linear's dashboard aesthetics
- Vercel's modern interface
- Cinematic sci-fi interfaces
- Premium SaaS platforms
- Modern AI-powered learning platforms

### Color palette
- Background: Deep black / midnight navy
- Primary accent: Electric pink / neon crimson
- Secondary accent: Electric blue / violet
- Success: Neon green
- Text: White, muted silver, grey
- Cards: Dark glassmorphism with subtle borders

### Visual elements
- Cinematic gradient backgrounds
- Subtle glowing accents
- Ambient animated light
- Smooth transitions
- Scroll-triggered animations
- Glassmorphism panels
- Animated progress bars
- Interactive charts
- Hover effects
- Floating particles used sparingly
- Premium typography
- Large editorial headings
- Smooth page transitions
- Skeleton loading animations
- Animated counters
- Subtle motion throughout the application

Do not overuse animations. The interface should look professional and premium, not like a gaming website.

The website must be responsive on:
- Desktop
- Laptop
- Tablet
- Mobile

---


# 27. CINEMATIC LANDING PAGE

Before login, create a premium landing page.

Hero section:

"YOUR FUTURE.
YOUR SKILLS.
YOUR PLACEMENT."

Subtitle:

"One platform to master coding, prepare for interviews, explore career paths, and turn your potential into your next opportunity."

Buttons:

[START YOUR JOURNEY]

[EXPLORE CAREER PATHS]

Include cinematic scrolling sections:

- Your placement journey
- Master coding
- Build your skills
- Explore career paths
- Prepare for interviews
- Track your progress
- Start today

Use premium visual storytelling, animated typography, subtle gradients, smooth scroll effects, and interactive cards.

---


# 28. UX QUALITY

Ensure:

- Every button works
- Every page has loading states
- Every page has error states
- Empty states are designed properly
- Forms have validation
- Success messages are displayed
- Error messages are understandable
- Navigation works
- Browser refresh does not break the application
- Mobile layout is optimized
- Data is persistent

---


## [ ] Authentication, profiles, personalization, and settings

# 2. AUTHENTICATION SYSTEM

Create a cinematic authentication experience inspired by the second uploaded image.

## Login page

Design a centered premium authentication panel with:

- Platform logo
- Platform name
- "Welcome Back" heading
- Cinematic background
- University email
- Password
- Show/hide password
- Remember me
- Forgot password
- Login button
- Google authentication option
- Create account option

Example:

"YOUR FUTURE STARTS HERE"

Welcome Back.

Sign in to your learning space and continue building your career.

[University Email]

[Password]

[Sign In]

Continue with Google

New here? Create your account.

## Signup page

Fields:
- Full name
- University email
- Password
- Confirm password
- University
- College
- Department
- Graduation year
- Student ID (optional)

Requirements:
- Email validation
- Password strength indicator
- Secure authentication
- Email verification
- Forgot-password functionality
- Session management
- Logout
- Profile creation
- Prevent duplicate accounts

Students must have their own accounts and their own individual progress.

---


# 20. USER PROFILE AND PERSONALIZATION

Create a user profile page.

Display:

- Profile picture
- Name
- University
- Department
- Graduation year
- Skills
- Career goal
- Learning progress
- Completed roadmaps
- Problems solved
- Achievements
- Learning streak

Allow students to update their profile.

Create personalized recommendations based on:
- Selected career path
- Skill level
- Performance
- Weaknesses
- Learning history

---


# 24. SETTINGS

Create settings page.

Sections:

- Profile
- Account
- Password
- Notifications
- Appearance
- Privacy
- Preferences

Allow:

- Dark mode
- Light mode
- Notification preferences
- Password change
- Account deletion
- Data export

---


## [ ] Student dashboard and real analytics

# 3. STUDENT DASHBOARD

After successful login, open a personalized dashboard.

The dashboard should be inspired by the first uploaded screenshot but redesigned with a cinematic premium layout.

## Dashboard header

Display:

"GOOD EVENING, [STUDENT NAME]"

"Small, consistent efforts today create extraordinary careers."

Include:
- Current date
- Personalized greeting
- Daily motivational quote
- Notification icon
- Profile menu

## Dashboard statistics cards

Create interactive cards for:

1. Current streak
   - Number of consecutive days studied
   - Weekly streak calendar
   - Longest streak

2. Learning time
   - Total hours studied
   - Weekly learning hours
   - Monthly learning hours

3. Problems solved
   - Total problems completed
   - Easy
   - Medium
   - Hard

4. Interview readiness
   - Readiness score out of 100
   - Progress percentage
   - Skill-based evaluation

5. Aptitude progress
   - Questions solved
   - Accuracy
   - Weak areas

6. Placement preparation score
   - Overall score
   - Technical preparation
   - Coding
   - Aptitude
   - Communication
   - Interview preparation

All values must come from actual user activity stored in the database.

Do not display fake statistics as real student statistics.

---


# 4. ANALYTICS AND PERFORMANCE

Create an interactive analytics section.

Include:

### Learning activity graph
- Daily learning hours
- Weekly performance
- Monthly performance
- Coding activity

### Coding progress
- Problems solved over time
- Difficulty distribution
- Language usage

### Skill analytics
- DSA
- Aptitude
- Technical subjects
- Interview preparation
- Communication

### Interview readiness graph
Display performance improvement over time.

### Weakness analysis
Automatically identify weak areas based on:
- Incorrect answers
- Low quiz scores
- Failed coding submissions
- Low accuracy
- Repeated mistakes

### Recommendations

Recommend what the student should practice next.

Example:

"Your SQL accuracy is 62%. Complete 10 intermediate SQL questions to improve your database interview readiness."

All analytics must be connected to actual stored data.

---


## [ ] Navigation and global search

# 5. SIDEBAR NAVIGATION

Create a premium collapsible sidebar.

## Workspace

- Dashboard
- Daily Goals
- Test Series
- Coding Problems
- Aptitude Practice
- Technical Quiz
- Interview Preparation

## Build Your Career

- Career Paths
- Learning Resources
- Placement Roadmap
- Resume Builder
- Company Preparation
- Mock Interviews

## Tools

- Code Runner
- Notes
- Bookmarks
- Progress Analytics

## Account

- Feedback
- Profile
- Settings
- Logout

Sidebar must have:
- Active navigation indicators
- Smooth transitions
- Icons
- Collapsible mode
- Mobile navigation drawer

---


# 23. SEARCH

Create a global search system.

Search through:

- Career paths
- Resources
- Coding problems
- Tests
- Quizzes
- Interview questions
- Companies

Include:
- Search suggestions
- Filters
- Recent searches
- Search results page

---


## [ ] Career paths and roadmap details

# 6. CAREER PATH SECTION

Create a career exploration page inspired by the third screenshot.

The page title:

"DISCOVER YOUR FUTURE"

"Find your direction. Master the skills. Build your career."

Display premium career cards with:

- Career title
- Description
- Required skills
- Difficulty
- Estimated learning duration
- Career demand
- Salary information, where verified
- Trending badge
- Career icon
- Explore Path button

Create these career paths:

1. Full Stack Developer
2. AI & Machine Learning Engineer
3. Data Scientist
4. Data Analyst
5. Cloud Engineer
6. DevOps Engineer
7. Cybersecurity Specialist
8. Software Engineer
9. Mobile App Developer
10. Frontend Developer
11. Backend Developer
12. Data Engineer
13. UI/UX Designer
14. AR/VR Developer

---


# 7. CAREER ROADMAP DETAILS

When a student opens a career path, display a complete learning roadmap.

For example:

## Full Stack Developer

### Phase 1 — Programming Fundamentals
- HTML
- CSS
- JavaScript
- Programming fundamentals

### Phase 2 — Frontend Development
- Advanced JavaScript
- React
- TypeScript
- Responsive design
- UI development

### Phase 3 — Backend Development
- Node.js
- Express
- REST APIs
- Authentication
- Middleware

### Phase 4 — Database
- SQL
- PostgreSQL
- MongoDB
- Database design

### Phase 5 — Developer Tools
- Git
- GitHub
- VS Code
- Linux

### Phase 6 — Deployment
- Docker
- Cloud
- CI/CD
- AWS

### Phase 7 — Projects
- Beginner projects
- Intermediate projects
- Advanced projects
- Portfolio projects

### Phase 8 — Interview Preparation
- DSA
- Technical interview questions
- System design fundamentals
- Resume preparation
- Mock interviews

Every phase must have:

- Topic list
- Detailed explanations
- Learning resources
- Video resources
- Documentation
- Practice exercises
- Projects
- Progress tracking
- Completion checkbox
- Bookmark option

Students must be able to track their progress through the roadmap.

---


## [ ] Resource library and management

# 8. RESOURCE MANAGEMENT SYSTEM

The career path must have a real resource library.

Each resource should contain:

- Resource title
- Description
- Category
- Career path
- Skill
- Difficulty
- Resource type
- URL
- Video URL
- PDF/file attachment, where applicable
- Estimated completion time
- Free/Paid indicator
- Admin recommendation
- Tags

Resource types:

- YouTube videos
- Courses
- Documentation
- Websites
- PDFs
- Practice platforms
- Projects
- Books
- GitHub repositories

Students should be able to:

- Search resources
- Filter by skill
- Filter by career
- Filter by difficulty
- Bookmark resources
- Mark resources as completed
- Track learning progress
- Open resources directly

Admins must be able to add, edit, delete, organize, and publish resources.

---


## [ ] Coding problems, editor, and secure code runner

# 9. CODING PROBLEMS SECTION

Create a complete coding practice platform.

## Problem categories

- Arrays
- Strings
- Linked Lists
- Stacks
- Queues
- Trees
- Graphs
- Dynamic Programming
- Searching
- Sorting
- Recursion
- Mathematics
- SQL
- JavaScript
- Python
- C
- C++
- Java

## Difficulty

- Easy
- Medium
- Hard

## Problem page

Display:

- Problem title
- Difficulty
- Problem description
- Input format
- Output format
- Constraints
- Examples
- Sample input
- Sample output
- Test cases
- Hints
- Editorial/solution
- Related problems

## Coding editor

Build a proper code editor with:

- Syntax highlighting
- Language selection
- Python
- C
- C++
- Java
- JavaScript
- TypeScript
- SQL
- Other supported languages

Features:

- Run code
- Submit code
- Reset code
- Copy code
- Save code
- Fullscreen editor
- Theme selection
- Input console
- Output console
- Error console
- Execution time
- Memory usage
- Test case results

The code editor should look and behave like a professional IDE.

Use Monaco Editor or an equivalent editor.

---


# 10. CODE RUNNER — MUST ACTUALLY WORK

The Code Runner is one of the most important features.

Do not create a fake code runner that only displays predefined output.

Integrate a real code execution backend such as:

- Judge0
- Piston
- A properly configured sandboxed execution service

Support the programming languages available through the chosen execution backend.

## Code execution requirements

The user must be able to:

1. Select a programming language.
2. Write code.
3. Enter custom input.
4. Click Run.
5. Execute the actual program.
6. View actual output.
7. View compilation errors.
8. View runtime errors.
9. View execution time.
10. View memory usage when available.
11. Reset the editor.
12. Save code snippets.
13. Download code.

For coding problems:

- Execute code against actual test cases.
- Compare actual output with expected output.
- Display Passed / Failed.
- Display test case results.
- Calculate execution time.
- Support multiple test cases.
- Support hidden test cases.
- Display Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded, and Accepted statuses.

## Security

Never execute student code directly on the main application server.

Use a secure sandboxed execution service with:
- Execution timeout
- Memory limits
- CPU limits
- Restricted filesystem
- Network restrictions
- Container isolation
- Abuse protection

The code runner must be functional for all languages supported by the selected execution service. Clearly indicate unsupported languages instead of pretending to execute them.

---


## [ ] Aptitude practice, test series, and technical quizzes

# 11. APTITUDE PRACTICE

Create a complete aptitude preparation system.

Categories:

### Quantitative Aptitude
- Percentages
- Profit and Loss
- Ratio and Proportion
- Time and Work
- Time, Speed and Distance
- Probability
- Permutations and Combinations
- Number Systems
- Averages
- Simple and Compound Interest

### Logical Reasoning
- Puzzles
- Blood Relations
- Coding and Decoding
- Seating Arrangements
- Directions
- Series
- Syllogisms

### Verbal Ability
- Grammar
- Vocabulary
- Reading Comprehension
- Sentence Correction
- Synonyms
- Antonyms

Features:
- Practice mode
- Timed tests
- Daily challenges
- Mock tests
- Difficulty selection
- Question explanations
- Accuracy tracking
- Score history
- Weak topic analysis

---


# 12. TEST SERIES

Create a Test Series system.

Test categories:

- Aptitude
- DSA
- Programming
- DBMS
- Operating Systems
- Computer Networks
- OOP
- Software Engineering
- Cloud Computing
- AI/ML
- Company-specific tests

Features:

- Timed examinations
- Multiple-choice questions
- Coding questions
- Navigation between questions
- Save answers
- Mark for review
- Submit test
- Auto-submit when time expires
- Result page
- Correct answers
- Detailed explanations
- Score analytics
- Test history

Admins must be able to create and publish tests.

---


# 13. TECHNICAL QUIZ ARENA

Create an interactive quiz system.

Include quizzes for:

- Python
- C
- C++
- Java
- JavaScript
- SQL
- DBMS
- Operating Systems
- Computer Networks
- OOP
- DSA
- HTML
- CSS
- React
- Cloud Computing
- AI/ML

Features:

- Difficulty selection
- Timed quiz
- Score
- Leaderboard
- Explanations
- Retry
- Daily challenge
- Quiz history

---


## [ ] Interview, company preparation, and placement roadmap

# 14. INTERVIEW PREPARATION

Create an interview preparation module.

Sections:

## Technical Interviews
- DSA
- Programming
- DBMS
- Operating Systems
- Computer Networks
- OOP
- System Design

## HR Interviews
- Tell me about yourself
- Strengths and weaknesses
- Why should we hire you?
- Career goals
- Teamwork
- Leadership
- Conflict resolution

## Company Preparation

Create company preparation pages for:

- TCS
- Infosys
- Wipro
- Accenture
- Cognizant
- Capgemini
- Amazon
- Microsoft
- Google
- Deloitte
- Other companies

Company pages should contain:

- Eligibility criteria
- Selection rounds
- Aptitude preparation
- Coding topics
- Interview questions
- Technical questions
- HR questions
- Preparation roadmap
- Resources

Do not fabricate official hiring requirements. Clearly label general preparation material and allow admins to update company information.

---


# 15. PLACEMENT ROADMAP

Create a structured placement preparation roadmap.

Example:

## 12-Month Placement Roadmap

### Months 1–2
- Programming fundamentals
- Python or C++
- Basic DSA

### Months 3–4
- Arrays
- Strings
- Searching
- Sorting
- Linked Lists

### Months 5–6
- Trees
- Graphs
- Recursion
- Dynamic Programming fundamentals

### Months 7–8
- SQL
- DBMS
- OS
- Computer Networks

### Months 9–10
- Projects
- Resume
- GitHub
- Aptitude

### Months 11–12
- Mock interviews
- Company preparation
- Coding tests
- HR preparation

The roadmap should be customizable according to the student's graduation year and current skill level.

---


## [ ] Resume builder

# 16. RESUME BUILDER

Create a resume builder.

Fields:

- Personal details
- Career objective
- Education
- Skills
- Projects
- Internships
- Certifications
- Achievements
- Experience
- Languages

Features:

- Professional templates
- Live preview
- Editable sections
- Save resume
- Download PDF
- ATS-friendly templates
- Multiple resume versions

---


## [ ] Feedback workflow

# 17. FEEDBACK SYSTEM

Create a dedicated feedback page.

Students can submit:

- Website feedback
- Bug reports
- Feature requests
- Resource suggestions
- Content corrections
- General feedback

Fields:

- Feedback category
- Subject
- Message
- Rating (1–5)
- Screenshot attachment (optional)

Display:

"Help us improve your placement journey."

Feedback must be stored in the database.

Students should be able to view their submitted feedback and its status:

- Submitted
- Under Review
- In Progress
- Resolved

Admins must have a feedback management dashboard.

Admin can:

- View all feedback
- Filter feedback
- Reply to feedback
- Change status
- Mark resolved
- Delete spam

---


## [ ] Admin dashboard and content management

# 18. ADMIN DASHBOARD

Create a completely separate Admin Dashboard.

Admin authentication must be separate from student privileges.

## Admin overview

Display:

- Total registered students
- Active students
- Total problems
- Total resources
- Total tests
- Feedback received
- Recent registrations
- Website activity
- Content statistics

## Content management

Admin must be able to:

### Career Paths
- Create
- Edit
- Delete
- Publish
- Add roadmap phases
- Add skills
- Add resources

### Learning Resources
- Upload
- Add links
- Edit
- Delete
- Categorize
- Publish
- Add descriptions

### Coding Problems
- Create problems
- Edit problems
- Delete problems
- Set difficulty
- Add constraints
- Add test cases
- Add hints
- Add solutions
- Add categories

### Tests
- Create test
- Add questions
- Add answers
- Add explanations
- Set timer
- Set difficulty
- Publish

### Quiz Questions
- Add
- Edit
- Delete
- Organize

### Company Preparation
- Create company pages
- Add preparation topics
- Add questions
- Add resources

### Students
- View student profiles
- View learning progress
- View activity
- Manage accounts
- Disable accounts when required

### Feedback
- View
- Reply
- Update status
- Resolve

## Admin content uploads

Allow uploading:
- PDFs
- Images
- Documents
- Study materials

Use secure file storage.

The admin dashboard must have a clean interface with forms, tables, search, filters, and confirmation dialogs.

---


## [ ] Database, backend persistence, and security

# 19. DATABASE AND BACKEND

Use a proper database architecture.

Recommended stack:

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Shadcn/UI
- Monaco Editor
- Recharts

### Backend
- Next.js API routes or a structured backend
- Node.js
- TypeScript

### Database
- PostgreSQL

### ORM
- Prisma

### Authentication
- Supabase Auth or a secure authentication solution

### Storage
- Supabase Storage or S3-compatible storage

### Code Execution
- Judge0 or another secure code execution API

## Database tables

Create properly related tables for:

- Users
- Profiles
- Roles
- Student activity
- Learning sessions
- Daily streaks
- Career paths
- Roadmap phases
- Skills
- Resources
- Resource bookmarks
- Resource completion
- Coding problems
- Test cases
- Code submissions
- Saved code
- Aptitude questions
- Quiz questions
- Tests
- Test attempts
- Test answers
- Interview questions
- Companies
- Company resources
- Feedback
- Feedback replies
- Notifications
- Resumes
- User achievements

Use:

- Proper primary keys
- Foreign keys
- Relationships
- Timestamps
- Data validation
- Indexes
- Appropriate cascading rules

All user information and learning progress must persist after refreshing the page or logging out and logging back in.

---


# 25. FUNCTIONALITY REQUIREMENTS

IMPORTANT:

Do not build a frontend-only website.

Every major feature must actually work.

Implement:

- Real authentication
- Real database
- Real CRUD operations
- Real admin management
- Real code execution
- Real test submissions
- Real quiz evaluation
- Real progress tracking
- Real feedback storage
- Real file uploads
- Real search
- Real bookmarking
- Real notifications
- Real analytics

Do not use:
- Fake buttons
- Empty pages
- Hardcoded student analytics
- Fake login
- Fake code execution
- Placeholder dashboards
- Nonfunctional links
- Mock database responses in production

If a feature requires API keys, provide a proper configuration system and explain exactly how to configure it.

Use environment variables.

---


# 26. SECURITY

Implement:

- Secure authentication
- Password hashing
- Role-based access control
- Admin-only routes
- Server-side validation
- API rate limiting
- Secure file uploads
- SQL injection prevention
- XSS protection
- CSRF protection where applicable
- Secure session management
- Authorization checks on every protected operation

Students must never be able to access admin APIs by manually changing URLs.

---


## [ ] Gamification and notifications

# 21. GAMIFICATION

Implement a meaningful gamification system.

Include:

- Daily streaks
- XP points
- Achievements
- Badges
- Leaderboards
- Daily goals
- Weekly challenges

Achievements examples:

- First Problem Solved
- 7-Day Streak
- 30-Day Streak
- 100 Problems Solved
- First Mock Test
- Roadmap Completed
- Consistent Learner

Gamification must be connected to actual student actions.

---


# 22. NOTIFICATIONS

Create a notification system.

Notifications for:

- Daily goals
- Streak reminders
- New resources
- New tests
- Feedback responses
- Roadmap recommendations
- Upcoming mock interviews

Students can mark notifications as read.

---


## [ ] Demo data, admin setup, and seeding

# 29. DEMO AND INITIAL DATA

Create initial admin account setup instructions.

Provide sample content for:

- Career paths
- Roadmaps
- Learning resources
- Coding problems
- Aptitude questions
- Technical quizzes
- Interview questions
- Company preparation

Sample content must be clearly distinguishable from actual user data.

Provide a proper database seeding script.

---


## [ ] Final connected application and deployment handoff

# 30. FINAL DELIVERABLE

Build the complete website and provide:

1. Fully functional frontend
2. Fully functional backend
3. Database schema
4. Authentication system
5. Admin dashboard
6. Student dashboard
7. Career path system
8. Resource management
9. Coding platform
10. Functional code runner
11. Aptitude system
12. Test series
13. Quiz arena
14. Interview preparation
15. Resume builder
16. Feedback system
17. Analytics
18. Notifications
19. Responsive design
20. Deployment instructions

Before completing the project:

- Test every navigation link.
- Test registration and login.
- Test admin authentication.
- Test database persistence.
- Test resource creation and editing.
- Test code execution.
- Test coding problem submissions.
- Test test-series submission.
- Test feedback submission.
- Test mobile responsiveness.
- Fix all errors.

Do not stop after creating the dashboard.

Build the entire application as a connected, working platform.

The final result should feel like a premium, cinematic, AI-powered university placement preparation ecosystem — a platform students genuinely use every day to prepare for internships, placements, coding interviews, and their future careers.

The design should be visually exceptional, but **functionality, data persistence, security, and reliability are the highest priorities**.
