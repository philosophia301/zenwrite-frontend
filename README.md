# ZenWrite

Minimalist English writing practice tool inspired by Monkeytype.
ZenWrite helps you improve your English writing skills through distraction-free typing practice and AI-powered feedback.

## Features

- **Zen Mode Typing**: Distraction-free interface for focused writing practice.
- **AI Study Set Creator**: Instantly create study materials from any Korean or English text.
- **Smart Feedback**: Get instant AI analysis on your writing habits and common mistakes.
- **Detailed Reports**: View session analytics including WPM, accuracy, and specific improvement points.
- **History Tracking**: Review your progress and past attempts for every sentence.

## Getting Started

1. **Clone the repository**

```bash
git clone https://github.com/philosophia301/zenwrite-frontend.git
cd zenwrite-frontend
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory and add your backend API URL:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

4. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI
- **Icons**: Lucide React
