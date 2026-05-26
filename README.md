# Swastik

A voice-first personal AI assistant built for students. It runs offline, respects your privacy, and gives you everything — news, markets, code help, music, and more — through a single voice command.

## What it does
- Morning briefings with live news and weather
- World conflict map with real-time pins
- Financial market charts (crypto + stocks)
- DSA practice problems and code explanations
- Spotify and YouTube integration
- Ambient mood modes (focus, chill, night)
- Full offline mode with native voice synthesis
- Privacy mode — zero network requests when enabled

## Tech Stack
- Frontend: Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- Backend: Python MCP Server (FastAPI)
- Auth: Firebase Authentication
- AI: Groq (LLaMA), Sarvam (Indian language TTS/STT)
- APIs: NewsAPI, Finnhub, OpenWeather, ACLED, YouTube, Spotify

## Project Structure
/swastik          → Next.js frontend
/server           → Python MCP tool server

## Setup

### Prerequisites
- Node.js 18+
- Python 3.10+
- Firebase project
- API keys (see Environment Variables section)

### Frontend
cd swastik
npm install
npm run dev

### Backend
cd server
pip install -r requirements.txt
python server.py

## Environment Variables
Copy .env.example to .env.local (frontend) and server/.env (backend) and fill in your keys. Never commit real keys.

## License
MIT
