import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Initialize Gemini SDK with User-Agent header for telemetry
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    console.warn('Warning: GEMINI_API_KEY is not configured or using placeholder.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// API Endpoint for generating daily suggestions based on FocusGuard metrics
app.post('/api/suggestions', async (req, res) => {
  try {
    const { timetable, usageLogs, alertRules, examMode, stats } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        success: true,
        isMock: true,
        suggestions: `### 🚀 FocusGuard AI Diagnostics (Demo Mode)
Your Gemini API Key is not yet configured, but here are standard FocusGuard diagnostics:

*   **Exam Mode active:** Since Exam Week Mode is **${examMode ? 'ACTIVE' : 'INACTIVE'}**, you should focus on the requested strict **70% College, 20% SSC, and 10% Cyber/NXT** syllabus distribution.
*   **Instagram Limit:** Your rule restricts Instagram to 30 minutes. Be careful not to breach this during your active study blocks.
*   **Study Consistency:** You have completed **${stats?.goalsCompleted || 0}%** of your goals today. Maintain your momentum!

*Configure your GEMINI_API_KEY in Settings > Secrets to unlock personalized generative diagnostics.*`
      });
    }

    const prompt = `
You are the FocusGuard AI Coach, integrated into a smart personal screen-time and timetable tracking Android app.
Analyze the user's current FocusGuard logs and provide highly practical, motivational, and hyper-targeted recommendations.

### CURRENT FOCUS DETAILS:
- **Exam Week Mode is:** ${examMode ? 'ACTIVE (Strict 70% College, 20% SSC, 10% Cyber/NXT time distribution is enforced)' : 'INACTIVE (Regular timetable is active)'}
- **Active Timetable/Routines for Today:**
${JSON.stringify(timetable, null, 2)}
- **App Usage Logs (Minutes used today):**
${JSON.stringify(usageLogs, null, 2)}
- **Configured Alert Rules & Limits:**
${JSON.stringify(alertRules, null, 2)}
- **Daily Progress Stats:**
  - Percentage of study goals completed: ${stats?.goalsCompleted || 0}%
  - Distraction Score / level: ${stats?.distractionLevel || 'Medium'}

### YOUR TASK:
Write a beautifully styled Markdown coaching report. It must include:
1. **🔍 Focus Diagnostic**: High-contrast, sharp analysis of today's screen-time and study session alignment. Identify if any app exceeds or is nearing its limit, and whether they are sticking to their routines.
2. **⚡ Actionable Playbook**: Exactly 3 bulleted recommendations tailored precisely to their current situation (especially addressing Exam Mode or any limits triggered). Use clear titles and bullet points.
3. **🔥 Focus Mantra**: A short, high-energy sentence to keep them inspired.

Ensure the output is clean, professional, motivating, and strictly uses markdown formatting. Keep the response concise (max 300 words).
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    return res.status(200).json({
      success: true,
      isMock: false,
      suggestions: response.text || 'Unable to generate suggestions at this time.'
    });

  } catch (error: any) {
    console.error('Error generating suggestions:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Internal Server Error'
    });
  }
});

// Configure development or production mode
const PORT = 3000;

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    // Serve static files from dist
    app.use(express.static(path.resolve(__dirname, 'dist')));
    
    // Catch-all route to serve the built index.html for SPA routing
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  } else {
    // Dynamically load Vite in middleware mode
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    
    // Use Vite's connect instance as middleware
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FocusGuard Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
