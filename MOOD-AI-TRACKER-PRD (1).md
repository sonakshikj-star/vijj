# 🧠 MOOD-AI-TRACKER — Product Requirements Document

## Project Overview

**App Name:** MOOD-AI-TRACKER  
**Type:** Full-Stack AI-Powered Mood Tracking Web Application  
**Framework:** Next.js 14 (App Router)  
**Purpose:** A student-focused mood tracking application that uses AI to analyze emotional patterns, generate flashcards, summarize mood reports, and provide an intelligent chatbot for mental wellness support — backed by student placement data insights.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend & Backend | Next.js 14 (App Router, Server Actions) |
| Database & Storage | Supabase (PostgreSQL + Storage Buckets) |
| AI Models | Hugging Face Inference API |
| Dataset | Kaggle — Student Placement Dataset |
| Chatbot LLM | Groq API (LLaMA 3 / Mixtral) |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts |
| PDF Generation | jsPDF or react-pdf |

---

## Architecture Overview

```
src/
├── app/
│   ├── page.tsx                  # Landing / Login page
│   ├── dashboard/
│   │   └── page.tsx              # Main dashboard
│   ├── mood/
│   │   ├── log/page.tsx          # Log mood entry
│   │   └── history/page.tsx      # Mood history & trends
│   ├── flashcards/
│   │   └── page.tsx              # AI Flashcard generator
│   ├── reports/
│   │   └── page.tsx              # Summary reports + PDF download
│   ├── chatbot/
│   │   └── page.tsx              # Groq-powered chatbot
│   └── api/
│       ├── mood/route.ts
│       ├── flashcards/route.ts
│       ├── summarize/route.ts
│       ├── chatbot/route.ts
│       └── upload-pdf/route.ts
├── components/
│   ├── MoodLogger.tsx
│   ├── MoodChart.tsx
│   ├── FlashCard.tsx
│   ├── ChatBot.tsx
│   ├── ReportViewer.tsx
│   └── Navbar.tsx
├── lib/
│   ├── supabase.ts
│   ├── huggingface.ts
│   ├── groq.ts
│   └── kaggle-data.ts
└── types/
    └── index.ts
```

---

## Database Schema (Supabase)

### Table: `users`
> Simple login table — NO auth/JWT required. Login by username only.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
```

### Table: `mood_entries`

```sql
CREATE TABLE mood_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  mood_score INTEGER CHECK (mood_score BETWEEN 1 AND 10),
  mood_label TEXT,         -- e.g. "happy", "anxious", "calm"
  journal_text TEXT,       -- optional free-text
  ai_analysis TEXT,        -- HuggingFace sentiment output
  created_at TIMESTAMP DEFAULT now()
);
```

### Table: `flashcards`

```sql
CREATE TABLE flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  topic TEXT,              -- e.g. "stress management", "mindfulness"
  created_at TIMESTAMP DEFAULT now()
);
```

### Table: `exercise_suggestions`

```sql
CREATE TABLE exercise_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  mood_entry_id UUID REFERENCES mood_entries(id),
  exercises JSONB NOT NULL,     -- [{ name, duration, description, emoji }]
  completed JSONB DEFAULT '[]', -- array of completed exercise names
  created_at TIMESTAMP DEFAULT now()
);
```

### Table: `reports`

```sql
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  summary TEXT,            -- AI-generated summary
  pdf_url TEXT,            -- Supabase storage URL
  date_range TEXT,         -- e.g. "2024-01 to 2024-02"
  created_at TIMESTAMP DEFAULT now()
);
```

### Supabase Storage Bucket: `mood-reports`
- **Bucket name:** `mood-reports`
- **Access:** Private (per user folder)
- **Folder structure:** `/{user_id}/{report_filename}.pdf`
- **File types allowed:** PDF only
- **Max file size:** 5MB

---

## Features & Pages

---

### 1. Login Page (`/`)

**Description:** Simple username-based login. No password, no auth. Just enter a username to access the app.

**UI Elements:**
- App logo + title "MOOD-AI-TRACKER"
- Input field: `Enter your username`
- Button: `Continue`
- On submit: check if username exists in `users` table → if not, create new user → redirect to `/dashboard`

**Logic:**
```
1. User enters username
2. Query Supabase: SELECT * FROM users WHERE username = ?
3. If not found → INSERT new user
4. Store user_id in localStorage
5. Redirect to /dashboard
```

---

### 2. Dashboard (`/dashboard`)

**Description:** Central hub showing mood overview, quick actions, and stats.

**UI Elements:**
- Welcome message: "Hello, {username} 👋"
- Today's mood summary card
- Weekly mood trend chart (line chart via Recharts)
- Quick action buttons:
  - ➕ Log Mood
  - 🃏 Generate Flashcards
  - 📄 Generate Report
  - 🤖 Chat with AI
- Placement insight card (from Kaggle dataset) — motivational stat like: *"Students who managed stress well had 78% placement rate"*

---

### 3. Log Mood Page (`/mood/log`)

**Description:** User logs their current mood with a score, label, and optional journal entry.

**UI Elements:**
- Mood score slider: 1–10
- Mood emoji selector: 😢 😟 😐 🙂 😊 😄 (mapped to score ranges)
- Mood label dropdown: Happy, Sad, Anxious, Calm, Excited, Stressed, Neutral
- Journal text area: *"How are you feeling today? (optional)"*
- Submit button: `Save Mood`

**AI Processing (HuggingFace):**
- On submit, send `journal_text` to HuggingFace Sentiment Analysis model
- Model: `distilbert-base-uncased-finetuned-sst-2-english`
- Store result in `mood_entries.ai_analysis`

**Logic:**
```
1. User fills form and submits
2. POST /api/mood
3. If journal_text provided → call HuggingFace sentiment API
4. Save mood_score, mood_label, journal_text, ai_analysis to Supabase
5. Show success toast + redirect to /dashboard
```

---

### 4. Mood History Page (`/mood/history`)

**Description:** Visual history of all mood entries with filters and trends.

**UI Elements:**
- Date range filter (last 7 days / 30 days / all time)
- Line chart: mood score over time (Recharts)
- Bar chart: mood label frequency
- List of past entries with date, score, label, journal excerpt
- Delete entry option

---

### 5. Flashcards Page (`/flashcards`)

**Description:** AI generates mental wellness flashcards based on the user's mood history or chosen topic.

**UI Elements:**
- Topic selector: Stress Management / Mindfulness / Motivation / Study Tips / Placement Prep
- Button: `Generate Flashcards`
- Flashcard carousel (flip animation):
  - Front: Question
  - Back: Answer
- Save to collection button
- Saved flashcards grid below

**AI Processing (HuggingFace):**
- Model: `google/flan-t5-large` or `mistralai/Mistral-7B-Instruct-v0.2`
- Prompt: *"Generate 5 mental wellness flashcard Q&A pairs about {topic} for a student feeling {mood_label}"*
- Parse response into question/answer pairs
- Save to `flashcards` table in Supabase

---

### 6. Reports Page (`/reports`)

**Description:** AI generates a mood summary report for a selected time period. User can download it as PDF and it's saved to Supabase Storage.

**UI Elements:**
- Date range picker
- Button: `Generate AI Summary`
- Report preview panel showing:
  - Overall mood trend description
  - Top emotions detected
  - AI insights & recommendations
  - Placement dataset correlation (e.g. *"High stress detected — similar students benefited from..."*)
- Button: `Download as PDF`
- Past reports list with download links

**AI Processing (HuggingFace):**
- Summarization model: `facebook/bart-large-cnn`
- Input: concatenated journal entries + mood scores from selected date range
- Output: 150–250 word AI summary

**PDF Flow:**
```
1. Generate summary via HuggingFace /api/summarize
2. Build PDF using jsPDF (client-side)
3. Upload PDF to Supabase Storage bucket "mood-reports"
4. Save PDF URL to reports table
5. Show download button
```

---

### 7. Chatbot Page (`/chatbot`)

**Description:** AI chatbot for real-time mental wellness conversation powered by Groq.

**UI Elements:**
- Chat window (full height, scrollable)
- Message bubbles (user = right, AI = left)
- Input field + Send button
- Typing indicator
- Suggested prompts:
  - *"I'm feeling stressed about exams"*
  - *"How can I improve my mood?"*
  - *"Give me a motivational quote"*

**AI Processing (Groq):**
- Model: `llama3-8b-8192` or `mixtral-8x7b-32768`
- System prompt:
  ```
  You are a compassionate AI wellness companion for students. 
  You help with mood management, stress relief, study tips, and emotional support.
  Keep responses concise, warm, and encouraging. 
  If user seems distressed, recommend speaking to a counselor.
  ```
- Maintain conversation history in state (last 10 messages)
- Stream responses for real-time feel

**API Route:** `POST /api/chatbot`
```json
{
  "messages": [{ "role": "user", "content": "..." }],
  "user_id": "uuid"
}
```

---

## API Routes

### `POST /api/mood`
Save a mood entry. Calls HuggingFace if journal text is provided.

### `GET /api/mood?user_id=&range=7d`
Fetch mood entries for a user within a date range.

### `POST /api/flashcards`
Generate flashcards via HuggingFace. Save to Supabase.

### `POST /api/summarize`
Summarize mood entries via HuggingFace BART model.

### `POST /api/upload-pdf`
Upload generated PDF to Supabase Storage bucket.

### `POST /api/chatbot`
Send message to Groq API. Return streamed AI response.

### `POST /api/exercise-suggest`
Generate 3 mood-matched exercise suggestions via Groq. Save to `exercise_suggestions` table.

---

## HuggingFace Models Used

| Feature | Model |
|---|---|
| Mood Sentiment Analysis | `distilbert-base-uncased-finetuned-sst-2-english` |
| Flashcard Generation | `google/flan-t5-large` |
| Report Summarization | `facebook/bart-large-cnn` |

**API Call Example:**
```javascript
// lib/huggingface.ts
const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;

export async function analyzeSentiment(text: string) {
  const response = await fetch(
    "https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text }),
    }
  );
  return response.json();
}
```

---

## Groq API Integration

```javascript
// lib/groq.ts
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function chat(messages: any[]) {
  const completion = await groq.chat.completions.create({
    model: "llama3-8b-8192",
    messages,
    max_tokens: 500,
    temperature: 0.7,
  });
  return completion.choices[0].message.content;
}
```

---

## Kaggle Dataset Integration

**Dataset:** Student Placement Dataset  
**Source:** Kaggle — `ahsan81/student-placement-dataset` (or similar)  
**Usage:** Static JSON file loaded at build time for motivational insights

**Fields used:**
- `cgpa` — academic performance
- `stress_level` — self-reported stress
- `placement_status` — placed / not placed
- `mood_score` — if available

**Integration:**
- Pre-process dataset → extract key statistics
- Save as `public/data/placement-insights.json`
- Load in dashboard and reports page
- Show contextual tip: *"Students with lower stress scores had X% higher placement rate"*

```typescript
// lib/kaggle-data.ts
import placementData from "@/public/data/placement-insights.json";

export function getMoodInsight(moodScore: number): string {
  if (moodScore <= 4) {
    return `Students who managed stress well improved placement rates by ${placementData.stressImpact}%`;
  }
  return `Keep it up! Positive mood correlates with ${placementData.positiveCorrelation}% better outcomes.`;
}
```

---

## Environment Variables

Create a `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# HuggingFace
HUGGINGFACE_API_KEY=your_huggingface_api_key

# Groq
GROQ_API_KEY=your_groq_api_key
```

---

## UI/UX Design Guidelines

- **Color Palette:**
  - Primary: `#6366f1` (Indigo)
  - Accent: `#22d3ee` (Cyan)
  - Background: `#0f172a` (Dark Navy)
  - Surface: `#1e293b` (Slate)
  - Text: `#f1f5f9`

- **Theme:** Dark mode by default

- **Typography:** Inter font (Google Fonts)

- **Components:** Use shadcn/ui for all UI components (Button, Card, Input, Dialog, Toast, Tabs)

- **Animations:** Framer Motion for page transitions and flashcard flip

- **Mobile Responsive:** All pages must be fully responsive

---

## Navigation

```
Navbar (persistent):
├── 🏠 Dashboard
├── 😊 Log Mood
├── 📊 History
├── 🃏 Flashcards
├── 📄 Reports
├── 🤖 Chatbot
└── 🏃 Exercises
```

---

## Installation & Setup

```bash
# 1. Create Next.js app
npx create-next-app@latest mood-ai-tracker --typescript --tailwind --app

# 2. Install dependencies
npm install @supabase/supabase-js groq-sdk jspdf recharts framer-motion
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input textarea badge toast tabs slider

# 3. Setup environment variables
cp .env.example .env.local
# Fill in all API keys

# 4. Run development server
npm run dev
```

---

## Non-Functional Requirements

- All API calls must have loading states and error handling
- HuggingFace models may have cold start — show skeleton loaders
- Groq responses should stream for chatbot feel
- PDF upload to Supabase should show upload progress
- App must work on mobile (responsive design)
- No authentication required — simple username-based session via localStorage

---

## 🚀 Unique Features (Not Found in Any Other App)

---

### ⚡ Feature 1: Mood-to-Music DNA Generator

**What it does:** Based on the user's mood score, journal text sentiment, and time of day — the app generates a unique "Mood DNA string" and maps it to a custom Spotify-style playlist recommendation with a visual waveform.

**Why it's unique:** No mood app generates a personalized audio identity — they just play generic lo-fi playlists.

**How it works:**
- Analyze mood entry with HuggingFace sentiment model
- Generate a "Mood DNA" code: e.g. `[SAD-HIGH-NIGHT-ANXIOUS]` → visual color bar
- Map DNA to curated YouTube Music embed or track names
- Show animated waveform visualization using Canvas API that pulses with the mood color

**UI:** Animated gradient waveform card on the dashboard — unique per day

---

### ⚡ Feature 2: Placement Mood Predictor (Kaggle AI)

**What it does:** Uses the Kaggle Student Placement Dataset to predict the user's placement probability based on their **current mood trend** — not just grades.

**Why it's unique:** No app has ever combined mood data with placement/career outcomes using real dataset ML predictions.

**How it works:**
- Load Kaggle placement dataset (pre-processed as JSON)
- Match user's 7-day average mood score + stress indicators to dataset patterns
- Use a simple scoring formula: `placement_score = (cgpa_weight * 0.4) + (mood_avg * 0.35) + (consistency * 0.25)`
- Show a placement readiness meter: 0–100% with trend arrow (↑ ↓ →)
- Show message: *"Students with your mood pattern had 74% placement rate — here's what top performers did differently"*

**UI:** Circular gauge on the dashboard with color zones (red/yellow/green)

---

### ⚡ Feature 3: Mood Time Capsule

**What it does:** User writes a message to their **future self** when in a specific mood. The app uses Groq AI to "seal" it and automatically surfaces it 7/14/30 days later when the user is in the **same mood again**.

**Why it's unique:** No app delivers messages triggered by emotional state — only by date/time.

**How it works:**
- User writes: *"Hey future me, if you're feeling anxious again — remember this..."*
- Groq analyzes and tags the emotional context
- Stored in Supabase with `trigger_mood` field
- On each login, compare current mood label to stored capsule triggers
- If match found → show sealed envelope animation → reveal message

**Supabase table:**
```sql
CREATE TABLE time_capsules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  message TEXT NOT NULL,
  trigger_mood TEXT,        -- mood label that will unlock it
  is_opened BOOLEAN DEFAULT false,
  unlock_after_days INTEGER DEFAULT 7,
  created_at TIMESTAMP DEFAULT now(),
  opened_at TIMESTAMP
);
```

**UI:** Envelope card with wax seal animation — bursts open when triggered

---

### ⚡ Feature 4: AI Mood Roast & Hype Mode

**What it does:** Two toggle modes powered by Groq:
- **Hype Mode 🔥** — When mood is low, the chatbot acts like a hype coach giving intense motivational pushes
- **Roast Mode 😂** — When mood is medium, user can request a gentle roast of their journal entry to lighten up

**Why it's unique:** Every wellness app is serious and calm. This adds humor and personality — making users actually *want* to open the app.

**How it works:**
- Toggle button on chatbot page: `Hype Me 🔥` / `Roast Me 😂`
- Groq system prompt switches:
  - Hype: *"You are a high-energy motivational coach. Be intense, use caps, emojis, sports analogies. Make them feel unstoppable."*
  - Roast: *"Gently roast the user's journal entry in a funny, kind way. Keep it light and end with encouragement."*
- One-tap activation, no setup needed

**UI:** Animated fire/laugh emoji toggle button with personality switch animation

---

### ⚡ Feature 5: Mood Streak Battle System (Gamification)

**What it does:** Turns consistent mood logging into a game with streaks, XP points, and unlockable badges — but the twist is the **Mood Consistency Score**, not just login streaks.

**Why it's unique:** Other apps do login streaks. This tracks *emotional stability* as a metric — the more consistent your mood range, the higher your score.

**How it works:**
- **Streak:** Log mood every day → streak counter increases
- **Consistency XP:** If mood variance is low (stable emotions) → bonus XP
- **Badges to unlock:**
  - 🧘 Zen Master — 7 days of mood score 6–8
  - ⚡ Comeback Kid — mood went from <4 to >7 in 3 days
  - 📚 Study Warrior — logged mood during exam weeks
  - 🏆 Placement Ready — 30-day mood average above 7
- XP displayed as a progress bar toward next badge

**Supabase table:**
```sql
CREATE TABLE user_gamification (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_xp INTEGER DEFAULT 0,
  badges JSONB DEFAULT '[]',
  last_logged_date DATE,
  updated_at TIMESTAMP DEFAULT now()
);
```

**UI:** XP bar + badge shelf on the dashboard — badge pop animation on unlock

---

### ⚡ Feature 6: Emotional Fingerprint Heatmap

**What it does:** Generates a GitHub-style contribution heatmap, but instead of commits — it maps **emotional intensity** across every hour of every day of the month.

**Why it's unique:** GitHub heatmaps for emotions don't exist anywhere. It makes your emotional life *visually scannable* at a glance.

**How it works:**
- Each mood entry has a timestamp
- Build a 7×(weeks) grid where each cell = one day
- Cell color = mood score mapped to gradient: `#ef4444` (score 1) → `#22c55e` (score 10)
- Hover/tap on any cell → popup shows that day's mood label + journal excerpt

**UI:** Full-width heatmap component on the History page using SVG/Canvas — looks stunning in dark mode

---

### ⚡ Feature 8: Mood-Based Exercise Suggestions

**What it does:** After every mood entry, the app recommends a personalized exercise or physical activity tailored to the user's current mood — bridging emotional wellness with physical health.

**Why it's unique:** No mood tracker connects emotional state to actionable physical wellness routines. This feature makes MOOD-AI-TRACKER a holistic wellness companion, not just a journaling tool.

**How it works:**
- Triggered automatically after saving a mood entry in `/mood/log`
- Uses mood score + mood label to select an exercise category:

| Mood Score | Mood Label | Suggested Exercise Category |
|---|---|---|
| 1–3 | Sad / Anxious | Gentle yoga, box breathing, slow stretching |
| 4–5 | Stressed / Neutral | Walk outside, light jogging, neck/shoulder stretches |
| 6–7 | Calm / Neutral | Bodyweight workout, cycling, dancing |
| 8–10 | Happy / Excited | HIIT, running, group sport, high-energy cardio |

- Groq AI generates a **specific, personalized 3-exercise routine** based on the mood label, score, and optionally the journal text sentiment:

```javascript
// Groq prompt for exercise suggestion
const systemPrompt = `You are a student wellness coach. Based on the student's mood, 
suggest exactly 3 exercises. Format as JSON: 
[{ "name": "", "duration": "", "description": "", "emoji": "" }]. 
Keep suggestions simple, no equipment needed unless optional.`;

const userPrompt = `Mood: ${moodLabel} (score: ${moodScore}/10). 
Journal sentiment: ${aiAnalysis}. Suggest 3 appropriate exercises.`;
```

- Each suggestion includes: exercise name, duration, short description, and an emoji
- User can mark exercises as "Done" — awards **+10 XP** to their gamification score (integrates with Feature 5)

**Supabase table:**
```sql
CREATE TABLE exercise_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  mood_entry_id UUID REFERENCES mood_entries(id),
  exercises JSONB NOT NULL,   -- array of { name, duration, description, emoji }
  completed JSONB DEFAULT '[]', -- array of completed exercise names
  created_at TIMESTAMP DEFAULT now()
);
```

**API Route:** `POST /api/exercise-suggest`
```json
// Request
{
  "user_id": "uuid",
  "mood_entry_id": "uuid",
  "mood_score": 4,
  "mood_label": "anxious",
  "ai_analysis": "NEGATIVE"
}

// Response
{
  "exercises": [
    { "name": "Box Breathing", "duration": "5 mins", "emoji": "🌬️", "description": "Inhale 4s, hold 4s, exhale 4s, hold 4s. Calms the nervous system." },
    { "name": "Seated Forward Fold", "duration": "3 mins", "emoji": "🧘", "description": "Sit, extend legs, reach for toes. Releases tension from lower back." },
    { "name": "Slow Walk", "duration": "10 mins", "emoji": "🚶", "description": "Walk at a comfortable pace outdoors or around your room." }
  ]
}
```

**UI — Exercise Card (shown after mood save):**
- Appears as a **bottom sheet / modal** on the Log Mood page after save
- Title: *"Here's what might help right now 💪"*
- 3 exercise cards side-by-side (horizontal scroll on mobile), each showing:
  - Emoji + exercise name
  - Duration badge
  - Short description
  - ✅ "Mark as Done" button (grants XP)
- "Skip for now" link to dismiss
- Completed exercises show a green checkmark with confetti micro-animation

**Component:** `src/components/ExerciseSuggestionSheet.tsx`
**API Route:** `src/app/api/exercise-suggest/route.ts`

**Dashboard Integration:**
- Add a small "Today's Move 🏃" widget on the dashboard showing today's suggested exercises with completion status

**Chatbot Integration:**
- The chatbot (Feature 4) is updated to also suggest exercises when users describe physical tension or low energy:
  - Suggested prompt added: *"Suggest an exercise for my mood"*
  - Groq system prompt updated to include exercise coaching capability

---

### ⚡ Feature 7: Smart Journal Autocomplete (Mood-Aware)

**What it does:** As the user types in the journal text area, HuggingFace text generation suggests sentence completions **based on their detected mood** — like GitHub Copilot but for feelings.

**Why it's unique:** No journaling app does mood-aware AI autocomplete inline.

**How it works:**
- User starts typing: *"Today I felt really..."*
- Debounced call (500ms) to HuggingFace text generation model: `gpt2` or `EleutherAI/gpt-neo-125M`
- Pass current mood score + partial text as prompt
- Show ghost text suggestion (like VSCode autocomplete)
- Press Tab to accept suggestion

**API call:**
```javascript
// Triggered on keyup with 500ms debounce
const suggestion = await fetch(HF_API, {
  body: JSON.stringify({
    inputs: `Mood: ${moodLabel}. Journal: ${journalText}`,
    parameters: { max_new_tokens: 20, temperature: 0.7 }
  })
});
```

**UI:** Ghost gray text appears inline after cursor — Tab key accepts it

---

## Updated Architecture (with Unique Features)

```
src/app/
├── time-capsule/page.tsx        # Feature 3
├── battle/page.tsx              # Feature 5 (streak + badges)
└── api/
    ├── capsule/route.ts
    ├── predict-placement/route.ts
    ├── journal-autocomplete/route.ts
    ├── gamification/route.ts
    └── exercise-suggest/route.ts  # Feature 8

src/components/
├── MoodDNAWaveform.tsx          # Feature 1
├── PlacementMeter.tsx           # Feature 2
├── TimeCapsuleCard.tsx          # Feature 3
├── HypeModeToggle.tsx           # Feature 4
├── XPBadgeShelf.tsx             # Feature 5
├── EmotionalHeatmap.tsx         # Feature 6
├── JournalAutocomplete.tsx      # Feature 7
└── ExerciseSuggestionSheet.tsx  # Feature 8
```

---

- Email/password authentication
- Real-time collaboration
- Push notifications
- Native mobile app
- Admin dashboard

---

*Built for Hackathon 2024 — MOOD-AI-TRACKER*
