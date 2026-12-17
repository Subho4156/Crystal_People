# Crystal People (Lite)

A lightweight internal performance check-in tool built for **Crystal Group** to manage monthly reviews for a team of 20 employees. Built with **React (Vite)**, **Supabase**, and the **Google Gemini API**.

---

## Features

### 1. Simple Role-Based Login
* Frictionless quick switcher between the **Manager Portal** (`Priya Sharma`) and any of the 20 seeded **Employees** loaded live from Supabase.
* No complex authentication required for rapid evaluation.

### 2. Manager Dashboard + AI Review Coach
* Select an employee and review month.
* Rate performance from **1 to 5** across three core dimensions:
  * **Output Quality**
  * **Attendance**
  * **Teamwork**
* Draft a written comment and run the **AI Review Coach** (`gemini-3.5-flash-lite`) before submitting. The AI returns structured JSON with:
  * **Consistency Check:** Flags contradictions between numeric scores and the written comment (e.g., a low score paired with overly positive text).
  * **Specificity Tip:** Actionable advice to make vague feedback more constructive.
  * **Suggested Rewrite:** A polished, professional 2–3 sentence rewrite with a one-click **"Use This Comment"** button.
* Persists one row per monthly review directly to Supabase.

### 3. Employee Dashboard (Timeline View)
* Displays the logged-in employee's monthly review history in a clean vertical timeline sorted from newest to oldest.
* Shows the overall average score, color-coded dimension badges (`4–5` green, `3` amber, `1–2` red), manager feedback, and timestamp.

---

## Tech Stack

* **Frontend:** React (Vite), inline CSS, `lucide-react` icons
* **Database:** Supabase (PostgreSQL) via `@supabase/supabase-js`
* **AI Integration:** Google Gemini API (`gemini-3.5-flash-lite`) using `responseMimeType: 'application/json'`
* **Hosting:** Vercel

---

## Database Schema

Two tables in Supabase (`public` schema):

### `employees`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary key |
| `name` | `text` | Full name |
| `email` | `text` | Unique email |
| `role` | `text` | `'manager'` or `'employee'` |
| `department` | `text` | Team/department name |

### `reviews`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary key |
| `employee_id` | `uuid` | Foreign key → `employees.id` |
| `review_month` | `text` | Format: `YYYY-MM` |
| `output_quality` | `int` | Score `1–5` |
| `attendance` | `int` | Score `1–5` |
| `teamwork` | `int` | Score `1–5` |
| `comment` | `text` | Manager's written feedback |
| `created_at` | `timestamptz` | Auto-generated timestamp |

> **Prototype Note:** Row-Level Security (RLS) is disabled on both tables to support the simple hardcoded login flow.

---

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/crystal-people.git
   cd crystal-people
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root folder (same level as `package.json`):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```
   *(Make sure `VITE_SUPABASE_URL` does **not** include `/rest/v1/` at the end.)*

4. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## Why I Used AI This Way

Instead of adding a generic chatbot or summarizing a small list of rows, I built the **AI Review Coach** directly into the manager's review workflow. Managers frequently write vague feedback or accidentally submit comments that contradict low numeric scores. By analyzing the draft before submission, the AI helps ensure every review on an employee's timeline is fair, specific, and consistent.

## Future Improvements

* Enable **Supabase Auth** and **Row-Level Security (RLS)** so employees can only access their own records.
* Move the **Gemini API call** to a serverless endpoint (e.g., Vercel API route) to keep the API key off the client.
* Add a unique constraint on `(employee_id, review_month)` to prevent duplicate reviews and support editing existing ones.
* Add **trend charts** and multi-month AI growth summaries once employees accumulate 3+ months of reviews.
* Migrate the codebase to **TypeScript** for stricter type safety.