# Unsolved Problems Backlog

This file is a ledger for deeply entrenched technical bugs or architectural flaws that cannot be solved quickly. We log them here to maintain development momentum and return to them later with a dedicated, high-precision strategy.

## 1. SWASTIK Voice Hallucination (Day 9 Intelligence Layer)
**Date Logged**: 2026-05-14
**Status**: OPEN
**Description**:
When SWASTIK uses the `set_reminder` or `remember_fact` tools, she occasionally hallucinates the underlying JSON or code execution stream and speaks it aloud through the TTS engine (e.g., saying "title underscore time am"). 

**Symptoms**:
- The Next.js API `/api/chat/route.ts` successfully calls the Python FastMCP server.
- The Python backend returns a plain English string.
- SWASTIK's final response string still sometimes contains raw JSON tool parameters instead of her natural conversational text.

**Attempted Fixes (Failed)**:
- Stripping `<function_call>` tags using regex in the response stream.
- Modifying the system prompt (`lib/prompts.ts`) to strictly ban the words "JSON", "underscore", "tool".
- Modifying the Python FastMCP tools to return natural language instead of dicts.
- Adding a global sanitizer to `JSON.parse` the LLM arguments and replace `_` with spaces.

**Future Solution Strategy**:
- SWASTIK's frontend text-to-speech engine (`app/api/tts/route.ts` or `VoiceOrb.tsx`) may be intercepting the raw data stream BEFORE the Next.js `route.ts` regex sanitizes it. We need to audit the exact chunk stream sent from Groq to the client to see exactly where the JSON is bleeding into the Voice buffer. 
- Consider disabling Groq's native `tool_choice: "auto"` and manually prompting for tool JSON to strictly control the pipeline.
