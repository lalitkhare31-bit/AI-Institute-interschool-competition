# AI Institute Satana — Interschool AI Competition 2026–27 Digital Portal

> **Official Digital Competition Management Platform**  
> **Location:** Satana, Baglan Taluka, Nashik District, Maharashtra, India  
> **Target Audience:** Students in Standards 8, 9 & 10, Parents, School Principals, Coordinators, Judges & Administrators  
> **Design Inspiration:** Skill India Digital Hub experience (navigation, accessibility, structured info, dashboards, multilingualism)

---

## 🌟 Key Features

1. **Multilingual Architecture:**
   - Native support for **English**, **मराठी (Marathi)**, and **हिन्दी (Hindi)**.
   - Devanagari font rendering optimization and persistent language preferences.
   - Accessibility font resizing controls (Normal, Large, Larger).

2. **Three-Round AI Competition Management:**
   - **Round 1 (General AI Quiz):** Scheduled for **15 December 2026**, Results **22 December 2026**. 15-minute countdown timer, question navigation, single/multiple-choice answers, auto-evaluation, server-side score calculation, and tamper-proof answer key concealment.
   - **Round 2 (AI Image Generation Challenge):** Scheduled for **28 December 2026**, Results **3 January 2027**. Prompt engineering challenge on *"AI for Rural & Agricultural Innovation in Maharashtra"*. Live image previews, AI tool tags, and declaration verification.
   - **Round 3 (AI Concept Challenge & Grand Finale):** Submission deadline **10 January 2027**, Grand Finale **15 January 2027**. Structured proposals addressing real local issues (e.g. smart onion storage in Baglan taluka), evaluation rubrics, and jury scoring.

3. **Role-Based Portals:**
   - **Student Dashboard (`/student/dashboard`):** Personalized registration ID (`AIS-2026-XXXX`), active round status, submissions tracker, scores, and downloadable authenticated digital certificates.
   - **School Coordinator Portal (`/school/dashboard`):** Real-time student roster for verified schools, completion tracking, coordinator circulars, and printable school-level reports.
   - **Judge / Evaluator Portal (`/judge/dashboard`):** Assigned submissions queue, 50-pt & 100-pt rubric grading matrix, slider scoring, and qualitative feedback.
   - **Administrator Control Panel (`/admin/dashboard`):** Live database telemetry (counts by standard, verified schools, submission volumes), school approval workflow, round schedule editor, quiz question bank editor, results publication, and immutable audit trail.
   - **Interactive Role Switcher Pill:** Built-in floating tester modal allowing one-click testing of all 4 user personas (Student, Coordinator, Judge, Admin) without password friction.

4. **Child Safety & Indian Data Protection Standards:**
   - Strict privacy safeguards for minors in Standards 8–10.
   - No Aadhaar or biometric data collection.
   - Mandatory parent/guardian consent recorded prior to competition entry.
   - Phone numbers and emails concealed from public leaderboards.

---

## 🏗️ Technology Stack

- **Framework:** Next.js 14 (App Router, React 18, TypeScript)
- **Styling:** Tailwind CSS (Navy Blue `#0B192C`, Royal Blue `#2563EB`, Cyan `#0284C7`, Gold `#F59E0B`)
- **Icons:** Lucide React
- **Database & Storage:**
  - Embedded atomic JSON database service (`data/db.json`) ensuring 100% out-of-the-box functionality with realistic Nashik district schools, questions, and telemetry without third-party dependencies.
  - Production-ready PostgreSQL & Supabase migrations (`supabase/migrations/20261101_init_schema.sql`) with 16 relational tables and Row Level Security (RLS) policies.
  - Optional cloud Supabase client (`src/lib/supabaseClient.ts`).

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- Node.js v18+ (tested on v24)
- npm or pnpm

### 2. Installation
```bash
# Clone the repository and enter the directory
cd "AI Institute interschool com"

# Install dependencies
npm install
```

### 3. Running Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production Build
```bash
npm run build
npm start
```

---

## 🗄️ Database Architecture & Migration

The complete PostgreSQL database schema with Row Level Security (RLS) policies is located at:
`supabase/migrations/20261101_init_schema.sql`

Tables implemented:
1. `profiles`
2. `schools`
3. `student_registrations`
4. `competition_settings`
5. `competition_rounds`
6. `quiz_questions`
7. `quiz_attempts`
8. `image_submissions`
9. `concept_submissions`
10. `evaluations`
11. `results`
12. `announcements`
13. `certificates`
14. `consent_records`
15. `audit_logs`

---

## 👥 Preconfigured Testing Personas

You can switch roles instantly using the **"Role Tester"** button in the top navigation bar:
- **Student:** Tanmay Rahul Ahire (Std 10, MVP High School Satana, Reg ID: `AIS-2026-1001`)
- **School Coordinator:** Prof. Ramesh Patil (MVP High School Satana)
- **Judge / Evaluator:** Dr. Sunita Deshmukh (AI Evaluator)
- **Administrator:** AI Institute Satana Administrator

---

## 🔒 Child Privacy & Compliance

Statutory policies are available under:
- `/privacy-policy`
- `/terms-and-conditions`
- `/competition-rules`
- `/guardian-consent`

© 2026–2027 AI Institute Satana. All rights reserved.
Tilak Road Campus, Satana, Taluka Baglan, District Nashik - 423301, Maharashtra, India.
