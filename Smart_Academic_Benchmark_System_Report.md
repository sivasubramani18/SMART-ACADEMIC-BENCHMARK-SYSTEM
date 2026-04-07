# SMART ACADEMIC BENCHMARK SYSTEM
## Mini Project Report

### Submitted in partial fulfillment of the requirements for the award of the degree of
### Bachelor of Engineering / Bachelor of Technology

### Department of Computer Science and Engineering

### Submitted by
- SIVASUBRAMANIYAM S
- VISHAL R
- VIGNESHWARAN M

### Guided by
Faculty Guide Name

### Institution Name
College Name

### Academic Year
2025-2026

---

# CERTIFICATE

This is to certify that the mini project report entitled **"Smart Academic Benchmark System"** is a bonafide work carried out by the above students under our supervision and guidance during the academic year 2025-2026, in partial fulfillment of the requirements for the award of the degree of Bachelor of Engineering / Bachelor of Technology.

Guide Signature: ____________________

Head of Department Signature: ____________________

Principal Signature: ____________________

Date: ____________________

Place: ____________________

---

# DECLARATION

We hereby declare that the project work entitled **"Smart Academic Benchmark System"** submitted by us is an original record of work carried out by us under the guidance of the faculty guide and has not formed the basis for the award of any degree, diploma, associate ship, fellowship, or any other similar title.

Student Signatures:
1. ____________________
2. ____________________
3. ____________________

---

# ACKNOWLEDGEMENT

We express our sincere gratitude to the management and administration of our institution for providing the infrastructure, laboratory support, and academic environment required to complete this mini project successfully. We extend our heartfelt thanks to the Principal and the Head of the Department for their encouragement and continuous support throughout the development of this work.

We are deeply indebted to our faculty guide for offering valuable suggestions, technical direction, encouragement, and timely feedback at every stage of the project. The guidance received helped us transform the idea of an academic analytics platform into a practical full stack application with meaningful features for students, faculty members, and administrators.

We also thank all the teaching and non-teaching staff members of the department for their assistance during the course of development and documentation. Our sincere appreciation goes to our friends and classmates who contributed through discussions, testing, feedback, and motivation.

Finally, we express our gratitude to our family members for their patience, moral support, and encouragement throughout the project duration.

---

# ABSTRACT

The **Smart Academic Benchmark System** is a full stack academic analytics and benchmarking platform designed to improve how educational institutions monitor student performance, compare academic outcomes, and identify intervention needs at an early stage. In many institutions, academic data such as semester performance, cumulative grade point averages, attendance, and skill-based assessment records are stored in isolated formats and are rarely transformed into actionable intelligence for decision-making. The proposed system addresses this gap by integrating academic records, benchmark analytics, skill metrics, subject-wise performance insights, readiness indicators, and role-based dashboards into a single web-based platform.

The application has been designed using a modern full stack architecture. The frontend is built using React and Vite, while the backend is implemented using Node.js and Express. A structured local data layer is used for demo and testing purposes, making the system easy to deploy, validate, and present without requiring a complex database setup during the mini project phase. The platform provides different interfaces for students, faculty members, and administrators. Students can view their academic progress, problem-solving analytics, subject-wise insights, benchmark comparisons, support alerts, and career readiness metrics. Faculty members can monitor departmental performance, identify students requiring support, and review intervention-oriented information. Administrators can access institution-wide analytics, risk indicators, reports, announcements, and data management utilities.

The system emphasizes academic benchmarking as a practical institutional tool rather than a simple grade display application. It supports comparison across department rank, overall rank, semester-wise SGPA, CGPA, subject performance, and skill or problem-solving metrics. Additional features such as target CGPA planning, readiness scores, support recommendations, role-based analytics, and subject intelligence improve the depth and usefulness of the platform.

The deployed version of the project demonstrates real-world usability by hosting the frontend on Vercel and the backend on Render. Overall, this mini project highlights how full stack web technologies can be effectively used to build an academic intelligence platform that helps institutions move from raw academic records to informed actions and better student outcomes.

**Keywords:** academic analytics, benchmark system, full stack development, student dashboard, faculty monitoring, subject analytics, readiness score, React, Node.js, Express

---

# TABLE OF CONTENTS

1. INTRODUCTION  
1.1 Background of the Work  
1.2 Motivation  
1.3 Problem Statement  
1.4 Objectives  
1.5 Scope of the Project  

2. LITERATURE SURVEY  
2.1 Introduction  
2.2 Existing System Overview  
2.3 Review of Related Works  
2.4 Gap Analysis  

3. OBJECTIVES AND METHODOLOGY  
3.1 Objectives  
3.2 System Architecture  
3.3 Module Overview  
3.4 Selection of Tools and Technologies  
3.5 Data Flow and User Roles  

4. PROPOSED SYSTEM AND IMPLEMENTATION  
4.1 Working of the System  
4.2 Frontend Design and User Interface  
4.3 Backend Services and API Design  
4.4 Benchmarking Engine  
4.5 Subject Analytics Module  
4.6 Career Readiness and Support Features  
4.7 Deployment Architecture  

5. RESULTS AND DISCUSSION  
5.1 Results  
5.2 Observations  
5.3 Advantages of the System  
5.4 Limitations of the Current Version  
5.5 Feasibility Study  
5.6 Novelty of the Work  
5.7 Discussion  

6. CONCLUSION AND FUTURE ENHANCEMENTS  
6.1 Conclusion  
6.2 Future Enhancements  
6.3 Scope for Research and Innovation  

REFERENCES  
APPENDIX

---

# LIST OF FIGURES

Figure 3.2.1 System Architecture Diagram  
Figure 3.5.1 User Role and Data Flow Diagram  
Figure 4.2.1 Student Dashboard Interface  
Figure 4.2.2 Admin Dashboard Interface  
Figure 4.2.3 Faculty Dashboard Interface  
Figure 4.5.1 Subject Insights Page  
Figure 4.7.1 Deployment Flow using Vercel and Render  

---

# CHAPTER 1
# INTRODUCTION

## 1.1 Background of the Work

Academic institutions generate a significant volume of student-related information every semester. This information includes semester grade point averages, cumulative grade point averages, attendance percentages, internal assessment records, laboratory outcomes, problem-solving scores, and subject-specific performance indicators. Despite the availability of this data, many institutions continue to rely on static spreadsheets, departmental records, or disconnected software systems that present information in a fragmented and non-analytical manner.

In the traditional academic workflow, students view their marks and attendance independently, faculty members maintain separate observation notes, and administrators collect summaries only at review time. Such a structure makes it difficult to identify academic risks early, compare performance across departments, or generate evidence-based interventions. As a result, institutions often react to poor performance only after it becomes serious.

The growth of web-based systems, data visualization libraries, and lightweight backend frameworks has made it possible to build integrated academic management applications that are not only informative but also analytical. A benchmarking system adds another layer of value by allowing students to compare themselves with departmental averages, top performers, and institution-wide metrics. It encourages self-improvement, helps faculty identify weak clusters, and enables administrators to monitor performance quality at scale.

The proposed **Smart Academic Benchmark System** is designed as a role-based full stack application that transforms academic records into actionable insights. It combines student dashboards, subject-level analysis, benchmark comparisons, readiness metrics, intervention-oriented faculty views, and administrative reporting into one platform. This approach improves transparency, decision-making, and support planning in educational environments.

## 1.2 Motivation

The motivation for this project originated from the observation that academic data is often available but underutilized. Students frequently know only their latest marks and grades, without understanding how they compare with their peers or how different performance factors such as attendance, skills, and subject scores contribute to their overall academic standing. Faculty members often have limited tools to systematically monitor which students need support. Administrators, similarly, lack a consolidated academic intelligence system that can provide department-level or institution-level insights without significant manual effort.

A benchmark-oriented academic system can create value in several ways. For students, it can improve awareness, motivation, and goal-setting. For faculty, it can reduce the delay in identifying low-performing students and help prioritize interventions. For administrators, it can support institutional quality monitoring and academic planning. The project was therefore motivated by the need to create a practical, modern, and user-friendly system that goes beyond basic result display and enables data-driven academic management.

Another important motivation was the opportunity to apply full stack development skills to a socially relevant academic problem. By combining React-based user interfaces, Express-based APIs, structured demo data, and visualization-driven analytics, the project demonstrates how web technologies can address educational challenges effectively.

## 1.3 Problem Statement

Existing academic systems in many colleges are limited to result publication, attendance tracking, or administrative record-keeping. They rarely offer integrated benchmarking, subject-wise analytics, skill-based comparisons, or role-based decision support. Students do not receive personalized insight into their academic standing. Faculty members do not always have a unified dashboard to detect at-risk students. Administrators must often rely on manual analysis to understand departmental trends.

The major problems identified are as follows:

- absence of a unified platform for student, faculty, and admin academic analytics
- lack of benchmarking based on CGPA, SGPA, subject marks, and skill performance
- insufficient support for early identification of weak students
- no centralized support recommendations or intervention tracking
- limited visibility into subject-level strengths and weaknesses
- poor accessibility of academic intelligence in an interactive visual format

Hence, there is a need for a system that can collect academic and skill-related data, process it into benchmark-oriented information, and present it through intuitive dashboards for different categories of users.

## 1.4 Objectives

The major objectives of the Smart Academic Benchmark System are:

- to build a full stack web application for academic analytics and benchmarking
- to provide separate interfaces for students, faculty members, and administrators
- to display CGPA, SGPA, attendance, skill scores, and subject-wise performance in a unified system
- to compare student performance with department-level and institution-level benchmarks
- to identify strong areas and weak areas using subject analytics
- to support faculty in detecting students who need mentoring or remediation
- to provide administrators with department-wide and institution-wide reporting
- to create a deployable application suitable for demonstration and practical academic use

## 1.5 Scope of the Project

The scope of the project includes the development of a deployable academic benchmarking platform for mini project demonstration and evaluation. The application covers core academic analytics features such as dashboarding, ranking, support insights, subject analysis, and role-based access. The project includes frontend, backend, and deployment components.

The current scope includes:

- student login, faculty login, and admin login
- academic dashboard with SGPA, CGPA, attendance, and readiness score
- subject-wise performance analytics
- problem-solving and skill benchmarking
- benchmark comparison against department and institution
- faculty intervention and support-oriented views
- administrator reports and data control features
- cloud deployment of frontend and backend

The current version does not include live institutional database integration, automatic mark uploads from ERP systems, or mobile applications. These can be taken up as future enhancements.

---

# CHAPTER 2
# LITERATURE SURVEY

## 2.1 Introduction

A literature survey provides the conceptual and practical foundation for system design. In the area of academic monitoring and student analytics, a variety of studies and platforms have attempted to address performance tracking, educational dashboards, student risk prediction, and analytics-based decision support. However, many of these efforts either focus only on data collection or only on result presentation, without integrating benchmark comparison, subject-level intelligence, and actionable role-based workflows.

This chapter examines the existing practices and related systems that influenced the design of the Smart Academic Benchmark System.

## 2.2 Existing System Overview

Existing systems can be broadly categorized into the following groups:

### a) Traditional student portals
These systems allow students to log in and view marks, attendance, timetable details, and result summaries. While useful for information access, they generally lack dynamic analysis and benchmarking.

### b) Learning management systems
Platforms such as Moodle or similar systems support assignment submission, course materials, and test records. However, they are not usually optimized for institutional academic benchmarking or rank-oriented analytics.

### c) Administrative ERP systems
College ERP systems often store data for examination processing, attendance, fee collection, and administration. They may provide reporting facilities, but such reports are often static and not personalized for different academic stakeholders.

### d) Data analytics dashboards
Some institutions use separate data dashboards or spreadsheet-based BI tools to analyze academic performance. These provide deeper analysis but are typically not integrated with student-facing or faculty-facing portals.

## 2.3 Review of Related Works

A review of related academic and educational technology works indicates several relevant trends:

### Student performance prediction systems
Research in educational data mining shows that attendance, internal marks, engagement, and past performance can be used to predict future student outcomes. These systems are useful for early warning, but many remain experimental rather than operational.

### Learning analytics dashboards
Learning analytics dashboards help summarize engagement and performance through visualization. They improve visibility but may not include rank-based benchmarking or institutional decision support.

### Benchmark-based educational monitoring
Benchmarking in education is often used for program evaluation or accreditation. However, benchmark concepts can also be adapted to student-level analytics, allowing learners to compare against peers, departmental averages, and performance targets.

### Full stack educational web applications
Recent full stack educational systems increasingly use JavaScript-based frameworks, role-based authentication, and cloud deployment for flexibility and speed of development. This project follows that modern implementation direction.

## 2.4 Gap Analysis

From the review of existing systems, the following gaps are observed:

| Existing Limitation | Impact | Proposed Solution |
|---|---|---|
| Static display of marks | No insight into relative performance | Dynamic benchmark comparison |
| No subject-level intelligence | Weak subjects remain hidden | Subject analytics module |
| Separate systems for students and faculty | Poor coordination | Unified role-based platform |
| Limited intervention support | Delayed academic response | Faculty support and intervention views |
| Lack of readiness indicators | No holistic academic picture | Composite readiness score |
| Minimal visual analytics | Low interpretability | Dashboard and chart-based interface |

The Smart Academic Benchmark System addresses these gaps by combining role-based access, analytics, benchmarking, subject insights, and support workflows into one integrated platform.

---

# CHAPTER 3
# OBJECTIVES AND METHODOLOGY

## 3.1 Objectives

The system was developed with the objective of translating raw academic records into usable decision intelligence. The technical and functional objectives include:

- creating a responsive frontend for multiple user roles
- building a backend API layer for academic and benchmark data access
- implementing seeded structured data for deployment-ready demonstration
- calculating student-wise and department-wise benchmark metrics
- displaying subject-level, semester-level, and skill-level academic insights
- supporting cloud deployment with frontend-backend separation

## 3.2 System Architecture

The system follows a client-server architecture.

### Frontend layer
The frontend is implemented using React with Vite. It handles routing, page rendering, API requests, authentication context, role-aware navigation, charts, and tables.

### Backend layer
The backend is built using Node.js and Express. It exposes REST-style routes for login, student analytics, rankings, support information, faculty overview, and administrative reporting.

### Data layer
Instead of relying on an external database for the mini project demonstration, the system uses a structured local data store generated from seeded academic data. This allows fast testing, predictable behavior, and easy deployment.

### Deployment layer
The frontend is deployed on Vercel and the backend is deployed on Render. Environment variable support is used to connect the frontend to the production backend URL.

### System architecture description
1. User logs in through the frontend.
2. Backend validates credentials and returns token and role information.
3. Frontend stores the token and requests role-specific APIs.
4. Backend computes benchmark, readiness, subject, and support analytics.
5. Frontend renders the results in dashboard components.

## 3.3 Module Overview

The system contains the following major modules:

### Student module
- dashboard
- academic trend
- subject insights
- skill matrix
- benchmark lab
- leaderboard
- career readiness
- alerts and support

### Faculty module
- department pulse dashboard
- interventions page
- support shortlist
- roster monitoring

### Admin module
- executive dashboard
- analytics studio
- reports center
- data lab

### Authentication module
- login for admin, faculty, and student roles
- token-based access control
- protected routes in frontend

## 3.4 Selection of Tools and Technologies

| Technology | Purpose |
|---|---|
| React | Frontend UI development |
| Vite | Fast build and dev environment |
| React Router | Navigation and route protection |
| Recharts | Graphical data visualization |
| Node.js | Backend runtime |
| Express.js | API framework |
| JSON / file-based store | Local demo data layer |
| JWT | Authentication token handling |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Git and GitHub | Version control |

The chosen stack is lightweight, modern, and suitable for academic project demonstration because it supports rapid development and easy hosting.

## 3.5 Data Flow and User Roles

### Student flow
A student logs in, accesses personal dashboard data, views academic progress, subject analytics, benchmark comparison, skill performance, and recommendations.

### Faculty flow
A faculty member logs in, accesses department-level overview data, identifies weak students, and reviews intervention-oriented insights.

### Admin flow
An administrator accesses institutional summaries, watchlists, reports, and data reset or management features.

The user-role structure ensures that each stakeholder receives only the information relevant to their decision-making responsibility.

---

# CHAPTER 4
# PROPOSED SYSTEM AND IMPLEMENTATION

## 4.1 Working of the System

The Smart Academic Benchmark System works as an integrated academic intelligence application. At login, the system identifies the user role and redirects the user to the appropriate dashboard. Each dashboard consumes role-specific backend APIs and renders meaningful academic analytics.

For students, the system gathers summary information such as latest CGPA, average SGPA, attendance, readiness score, benchmark ranking, recent activities, and support recommendations. It also provides access to deeper pages such as subject insights and skill analytics.

For faculty members, the system aggregates departmental data and highlights students needing support, together with top-performing students and intervention data.

For administrators, the system compiles institution-wide data into visual summaries, risk-oriented watchlists, departmental averages, and reporting tables.

## 4.2 Frontend Design and User Interface

The frontend uses a professional dashboard theme with role-based navigation. The design emphasizes clarity, contrast, readability, and structured presentation of academic information.

### Frontend design principles
- clear hierarchy of information
- dashboard-first design for each role
- visual comparison using charts and metric cards
- responsive layout for desktop and mobile screens
- role-oriented sidebar navigation
- professional academic product theme

### Important frontend pages

#### Student dashboard
Displays latest CGPA, average SGPA, readiness score, benchmark rank, academic curve, recommendations, and recent activity.

#### Academic trend page
Presents semester-level SGPA and CGPA with a narrative semester summary and tabular report.

#### Subject insights page
Introduced to strengthen the academic value of the project, this page highlights strongest and weakest subjects, theory and practical averages, subject-level bar charts, and semester-specific subject tables.

#### Skill matrix page
Shows problem-solving records, pass rate, skill-wise points, and related performance indicators.

#### Career readiness page
Provides a synthesized view of academic progress, attendance, placement track, and readiness factors.

#### Alerts and support page
Displays announcements, support recommendations, and active intervention notes relevant to the student.

#### Faculty and admin pages
Provide role-specific dashboards for institutional and departmental monitoring.

## 4.3 Backend Services and API Design

The backend is structured using Express routes and analytics helper functions.

### Main backend routes
- `/auth/login`
- `/auth/demo-accounts`
- `/students/me`
- `/students/subjects`
- `/students/support`
- `/students/benchmark`
- `/students/benchmark/sgpa`
- `/students/benchmark/ps`
- `/rankings/cgpa`
- `/rankings/sgpa`
- `/rankings/ps`
- `/admin/overview`
- `/admin/roster`
- `/admin/faculty-overview`

### Backend processing responsibilities
- token verification
- user role control
- student summary computation
- benchmark rank computation
- subject analytics computation
- readiness score calculation
- admin and faculty aggregate analytics

## 4.4 Benchmarking Engine

The benchmarking engine is one of the core contributions of the project. It calculates student performance relative to department and institution.

### Supported benchmark dimensions
- CGPA benchmarking
- SGPA benchmarking by semester
- skill or problem-solving benchmarking
- rank and topper comparison
- departmental average comparison

### Benchmark output examples
- overall rank
- department rank
- department topper
- overall topper
- average score for department
- average score for institution

This makes the platform more reflective and motivational than a plain academic result viewer.

## 4.5 Subject Analytics Module

The subject analytics module was introduced to make the academic analysis more meaningful and granular. Instead of only showing overall semester values, the platform now stores subject-level performance for each semester and derives analytical summaries.

### Data stored per subject
- subject code
- subject name
- semester
- category (theory or practical)
- credits
- mark
- grade point
- status

### Subject analytics generated
- strongest subject
- weakest subject
- average mark by subject
- theory average
- practical average
- semester-wise subject table
- semester-specific subject chart

This module improves academic usefulness because students and faculty can identify exactly where improvement is needed.

## 4.6 Career Readiness and Support Features

The project also includes a career-oriented layer that combines academic and skill indicators.

### Career readiness page
This page combines readiness score, target gap, placement track, mentor details, and benchmark information.

### Support page
This page centralizes student-facing support information, including announcements, intervention notes, and recommendations.

These features extend the system from an academic monitoring tool to a practical student support tool.

## 4.7 Deployment Architecture

The frontend and backend are deployed separately in a production-ready style.

### Deployment model
- frontend hosted on Vercel
- backend hosted on Render
- frontend configured with `VITE_API_URL`
- backend configured with `CORS_ORIGIN`

### Deployment significance
This separation reflects real-world full stack deployment practice and demonstrates that the application can be accessed through public URLs rather than remaining a local-only prototype.

---

# CHAPTER 5
# RESULTS AND DISCUSSION

## 5.1 Results

The developed system successfully delivers the intended features across student, faculty, and admin roles.

### Student results
- login works with role-based redirection
- dashboard loads benchmark and readiness information
- academic trend page shows semester progression
- subject insights page displays subject-wise performance correctly
- support and career pages provide contextual guidance

### Faculty results
- department dashboard shows average performance and support list
- interventions page highlights mentoring priorities

### Admin results
- executive dashboard shows institutional statistics
- reports center provides report-oriented tables
- data lab supports seeded testing and student record operations

### Deployment results
- frontend deployed successfully on Vercel
- backend deployed successfully on Render
- environment variable-based connection established between frontend and backend

## 5.2 Observations

Several observations were made during implementation and testing:

- benchmark metrics improve the clarity of academic interpretation
- subject-wise data makes the system more academically meaningful
- a role-based approach improves usability by reducing clutter for each user type
- seeded structured data is effective for mini project demonstration
- separate deployment introduces real-world considerations such as CORS and environment variables

## 5.3 Advantages of the System

The major advantages are:

- integrated academic analytics in a single platform
- benchmarking beyond basic mark display
- subject-level granularity
- support for faculty and admin action
- deployable full stack architecture
- structured and extensible code organization
- professional role-based user experience

## 5.4 Limitations of the Current Version

The current system is strong for demonstration and mini project use, but some limitations remain:

- no live institutional database integration
- no automatic import from ERP systems
- no advanced predictive machine learning model yet
- no PDF report generation built into the deployed version
- no student edit history or audit workflow
- subject data is demo-seeded rather than institution-fed

## 5.5 Feasibility Study

### Technical feasibility
The system is technically feasible because it uses widely adopted web technologies with manageable infrastructure requirements.

### Economic feasibility
The project is cost-effective for mini project development because free or low-cost hosting platforms are sufficient.

### Operational feasibility
The application is practical for institutional use because each stakeholder role receives targeted information.

### Schedule feasibility
The project was feasible to complete in the mini project timeline due to modular implementation and incremental enhancement.

## 5.6 Novelty of the Work

The novelty of the project lies in combining the following within one academic platform:

- role-based benchmark dashboards
- subject-wise academic intelligence
- support and intervention visibility
- readiness-oriented academic view
- deployable full stack implementation

The integration of these features in a single academic mini project system makes it more comprehensive than a standard mark-viewing or result-processing application.

## 5.7 Discussion

The Smart Academic Benchmark System demonstrates how academic information systems can evolve from passive storage portals to insight-generating platforms. By combining comparative analytics with role-based design, the project improves not only visibility but also actionability. Students can better understand where they stand. Faculty can prioritize support. Administrators can review institutional quality indicators efficiently.

The addition of subject analytics strengthens the educational relevance of the project. It also opens a path for future predictive academic intelligence systems. Therefore, the project is not only a technical implementation but also a practical educational management tool.

---

# CHAPTER 6
# CONCLUSION AND FUTURE ENHANCEMENTS

## 6.1 Conclusion

The Smart Academic Benchmark System was successfully designed, developed, deployed, and tested as a full stack academic analytics platform. The project addresses important institutional needs by providing role-based dashboards, benchmark comparisons, subject-wise analysis, support-oriented views, and reporting capabilities in a unified environment.

The system moves beyond the conventional scope of student portals by interpreting academic records through benchmarking and insight generation. This makes it more useful for students seeking self-improvement, faculty members responsible for academic guidance, and administrators concerned with institutional performance.

The successful deployment of the frontend on Vercel and backend on Render further demonstrates the practical viability of the project in real-world web environments.

## 6.2 Future Enhancements

Possible future enhancements include:

- integration with a live database such as MongoDB or PostgreSQL
- direct import of attendance and marks from institutional ERP systems
- PDF report generation for student and department reports
- predictive analytics using machine learning models
- notification service through email or mobile alerts
- audit logs and admin edit history
- faculty note creation and intervention updates from the interface
- student profile editing and parent access modules
- richer filtering and export support for admin reports

## 6.3 Scope for Research and Innovation

This project opens multiple directions for future research and advanced development:

- early warning systems for academic risk prediction
- explainable student performance analytics
- AI-based personalized academic recommendation engines
- institution-wide quality benchmarking models
- adaptive intervention planning using data mining
- learning analytics integration with classroom platforms

Thus, the project can be extended into a full academic decision support ecosystem with significant practical and research value.

---

# REFERENCES

1. React Documentation, Meta Open Source.
2. Vite Documentation.
3. Node.js Official Documentation.
4. Express.js Official Documentation.
5. JSON Web Token Documentation.
6. Recharts Documentation.
7. Vercel Deployment Documentation.
8. Render Deployment Documentation.
9. Educational Data Mining research papers related to student performance analytics.
10. Learning Analytics literature on dashboard-based educational decision support.

---

# APPENDIX

## Appendix A: Frontend Modules

The frontend includes the following modules and pages:

- Login
- Student Dashboard
- Academic Trend
- Subject Insights
- Skill Matrix
- Benchmark Lab
- Career Readiness
- Alerts and Support
- Leaderboard
- Faculty Dashboard
- Faculty Interventions
- Admin Dashboard
- Analytics Studio
- Reports Center
- Data Lab

## Appendix B: Backend Modules

The backend includes the following major route groups:

- Authentication routes
- Student routes
- Benchmark routes
- Admin routes
- Analytics helper functions
- Seed data and local store generation utilities

## Appendix C: Suggested Figures to Insert

To reach the expected final report size and presentation quality, include screenshots of:

1. Login page
2. Student dashboard
3. Academic trend page
4. Subject insights page
5. Skill matrix page
6. Benchmark page
7. Career readiness page
8. Support page
9. Faculty dashboard
10. Faculty interventions page
11. Admin dashboard
12. Admin reports page
13. Data lab page
14. Vercel deployment page
15. Render deployment page

## Appendix D: Suggested Tables to Insert

1. Tools and technologies table
2. Existing system vs proposed system comparison table
3. API route summary table
4. Module summary table
5. Feasibility study table
6. Advantages and limitations table

## Appendix E: Contribution Summary

### Student 1
Frontend development, layout design, deployment support, and report preparation.

### Student 2
Backend route development, analytics logic, and seeded data preparation.

### Student 3
Testing, verification, UI refinement, documentation, and deployment validation.

---

# NOTES FOR FINAL WORD/PDF CONVERSION

To expand this report to approximately 45 pages in your final submission:

- use 12 pt Times New Roman
- use 1.5 line spacing
- add certificate, signature, and declaration pages
- insert all UI screenshots listed in Appendix C
- add architecture diagram and flow diagram images
- add code snippets for key frontend and backend files in appendix
- include deployment screenshots and output screenshots
- include table of contents, list of figures, and page numbering

With screenshots, diagrams, appendix code extracts, and proper formatting, this report will comfortably extend to around 45 pages.

---

# ADDITIONAL CONTENT FOR FINAL SUBMISSION

## Existing System vs Proposed System

| Feature | Existing Academic Record Systems | Smart Academic Benchmark System |
|---|---|---|
| Result viewing | Static semester mark display | Dynamic dashboards with trend visualization |
| Benchmark comparison | Usually absent | Department rank, overall rank, topper comparison |
| Subject analytics | Limited or unavailable | Strongest subject, weakest subject, subject averages |
| Faculty support view | Separate or manual | Department pulse and intervention dashboard |
| Admin reporting | Spreadsheet-based or manual | Institution-level analytics and report center |
| Student guidance | Not available | Recommendations, support alerts, career readiness |
| Deployment | Often intranet-only | Cloud deployed frontend and backend |

## Module Summary Table

| Module | Users | Purpose |
|---|---|---|
| Authentication | All | Login, token handling, role routing |
| Student Dashboard | Student | Academic overview and benchmark pulse |
| Academic Trend | Student | Semester SGPA and CGPA analysis |
| Subject Insights | Student | Subject-wise marks and averages |
| Skill Matrix | Student | Problem-solving and skill analytics |
| Benchmark Lab | Student | Comparison with department and institution |
| Career Readiness | Student | Readiness and placement-oriented view |
| Alerts and Support | Student | Announcements and interventions |
| Department Pulse | Faculty | Department monitoring and support shortlist |
| Interventions | Faculty | Action-focused mentoring view |
| Executive Dashboard | Admin | Institution-wide overview |
| Analytics Studio | Admin | Cohort and department analytics |
| Reports Center | Admin | Structured report-style output |
| Data Lab | Admin | Seed reset and manual data control |

## API Route Summary Table

| Route | Method | Description |
|---|---|---|
| /auth/login | POST | Authenticates a user and returns token |
| /auth/demo-accounts | GET | Returns seeded demo credentials |
| /students/me | GET | Returns student profile, summary, academics, subjects, ps, and recommendations |
| /students/subjects | GET | Returns subject-level analytics and rows |
| /students/support | GET | Returns support recommendations, announcements, and interventions |
| /students/me/target | PUT | Updates student target CGPA |
| /students/benchmark | GET | Returns benchmark summary based on CGPA |
| /students/benchmark/sgpa | GET | Returns SGPA benchmark for a semester |
| /students/benchmark/ps | GET | Returns skill benchmark for problem-solving metrics |
| /rankings/cgpa | GET | Institution or department CGPA ranking |
| /rankings/sgpa | GET | Semester SGPA ranking |
| /rankings/ps | GET | Skill-wise ranking |
| /admin/overview | GET | Admin institutional analytics overview |
| /admin/roster | GET | Admin student roster view |
| /admin/students | POST | Adds a student into the local store |
| /admin/reset-demo-data | POST | Restores seeded dataset |
| /admin/faculty-overview | GET | Faculty or admin department view |

## Testing Strategy

The project was tested using functional testing, interface testing, route validation, and deployment-level testing. Since the application has three different roles and several interconnected pages, testing focused on both correctness and consistency of displayed academic information.

### Testing objectives
- verify login and role-based redirection
- verify backend responses for seeded data
- verify benchmark calculations
- verify subject analytics generation
- verify page rendering under deployed environment
- verify frontend-backend connectivity using environment variables

## Sample Test Cases

| Test Case ID | Test Description | Expected Result | Status |
|---|---|---|---|
| TC01 | Login as student | Redirect to student dashboard | Pass |
| TC02 | Login as faculty | Redirect to faculty dashboard | Pass |
| TC03 | Login as admin | Redirect to admin dashboard | Pass |
| TC04 | Open academic trend page | SGPA and CGPA chart should load | Pass |
| TC05 | Open subject insights page | Subject marks and averages should display | Pass |
| TC06 | Open benchmark page | Rank and comparison data should load | Pass |
| TC07 | Open support page | Announcements and recommendations should display | Pass |
| TC08 | Reset seeded data from admin | Dataset should be restored | Pass |
| TC09 | Connect deployed frontend to backend | API calls should succeed from Vercel to Render | Pass |
| TC10 | Access /health route | Backend status JSON should return successfully | Pass |

## Feasibility Study Table

| Type of Feasibility | Description |
|---|---|
| Technical Feasibility | Uses standard and stable web technologies such as React, Node.js, and Express |
| Economic Feasibility | Deployable on low-cost or free student developer infrastructure |
| Operational Feasibility | Suitable for students, faculty, and administrators with role-based dashboards |
| Schedule Feasibility | Modular implementation supports completion within mini project timeline |
| Maintenance Feasibility | Codebase is structured and can be extended in future phases |

## Deployment Steps Summary

### Frontend Deployment
- frontend built using Vite
- deployed to Vercel
- production API URL configured using `VITE_API_URL`

### Backend Deployment
- backend hosted on Render
- CORS configured using `CORS_ORIGIN`
- deployed service exposes health and route endpoints publicly

### Deployment Benefit
This deployment pattern reflects a real-world industry-style separation of frontend and backend services and adds value to the mini project demonstration.

---

# DIAGRAMS FOR REPORT

## System Architecture Diagram

```mermaid
flowchart TD
    A[Student / Faculty / Admin User] --> B[React Frontend on Vercel]
    B --> C[Express Backend on Render]
    C --> D[Authentication Module]
    C --> E[Student Analytics Module]
    C --> F[Benchmark Engine]
    C --> G[Faculty Analytics Module]
    C --> H[Admin Reporting Module]
    C --> I[Seeded Academic Data Store]
```

## User Role Flow Diagram

```mermaid
flowchart TD
    A[Login Page] --> B{User Role}
    B -->|Student| C[Student Dashboard]
    B -->|Faculty| D[Faculty Dashboard]
    B -->|Admin| E[Admin Dashboard]
    C --> C1[Academic Trend]
    C --> C2[Subject Insights]
    C --> C3[Benchmark Lab]
    C --> C4[Skill Matrix]
    C --> C5[Career Readiness]
    C --> C6[Alerts and Support]
    D --> D1[Department Pulse]
    D --> D2[Interventions]
    E --> E1[Analytics Studio]
    E --> E2[Reports Center]
    E --> E3[Data Lab]
```

## Data Processing Flow Diagram

```mermaid
flowchart LR
    A[Seeded Academic Data] --> B[Backend Analytics Functions]
    B --> C[Student Summary]
    B --> D[Benchmark Calculations]
    B --> E[Subject Analytics]
    B --> F[Faculty Overview]
    B --> G[Admin Overview]
    C --> H[Frontend Dashboards]
    D --> H
    E --> H
    F --> H
    G --> H
```

## Deployment Flow Diagram

```mermaid
flowchart LR
    A[GitHub Repository] --> B[Vercel Frontend Deployment]
    A --> C[Render Backend Deployment]
    B --> D[Production Frontend URL]
    C --> E[Production Backend URL]
    D --> E
```

---

# SCREENSHOT PLACEMENT GUIDE

Insert screenshots in the following sequence after the corresponding sections:

1. Login page after Section 4.2
2. Student Dashboard after Section 4.2
3. Academic Trend page after Section 4.2
4. Subject Insights page after Section 4.5
5. Skill Matrix page after Section 4.2
6. Benchmark Lab page after Section 4.4
7. Career Readiness page after Section 4.6
8. Alerts and Support page after Section 4.6
9. Faculty Dashboard after Section 4.2
10. Faculty Interventions page after Section 4.2
11. Admin Dashboard after Section 4.2
12. Reports Center page after Section 5.1
13. Data Lab page after Section 5.1
14. Vercel deployment screenshot after Section 4.7
15. Render deployment screenshot after Section 4.7
16. Backend health endpoint screenshot after Section 5.1

## Suggested Page Distribution for 45 Pages

| Section | Approximate Pages |
|---|---|
| Cover, certificate, declaration | 3 |
| Acknowledgement and abstract | 2 |
| Table of contents and list of figures | 2 |
| Chapter 1 | 5 |
| Chapter 2 | 5 |
| Chapter 3 | 5 |
| Chapter 4 | 10 |
| Chapter 5 | 5 |
| Chapter 6 | 3 |
| References and appendix | 5 |

This page allocation is suitable if screenshots and diagrams are inserted properly.

## Final Submission Tips

- keep chapter headings bold and centered
- number all tables and figures properly
- insert captions below every screenshot
- use consistent margins and font style throughout the document
- keep code snippets only in appendix, not inside main chapters
- add your guide name, college name, and department details before final submission
