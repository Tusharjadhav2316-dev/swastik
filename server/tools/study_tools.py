import aiohttp
import json
import random
from fastmcp import FastMCP
from config import GROQ_API_KEY, db

async def call_groq_json(prompt: str, fallback: dict) -> dict:
    if not GROQ_API_KEY:
        print("SWASTIK Python: GROQ_API_KEY not found.")
        return fallback

    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {
                "role": "system",
                "content": "You are an expert coding assistant. Always output valid JSON only, matching the requested structure perfectly, without any markdown formatting or code blocks."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"}
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(url, headers=headers, json=payload, timeout=aiohttp.ClientTimeout(total=15)) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    content = data["choices"][0]["message"]["content"]
                    content = content.strip()
                    if content.startswith("```json"):
                        content = content[7:]
                    if content.startswith("```"):
                        content = content[3:]
                    if content.endswith("```"):
                        content = content[:-3]
                    return json.loads(content.strip())
                else:
                    err_text = await resp.text()
                    print(f"Groq API error in study_tools ({resp.status}): {err_text}")
    except Exception as e:
        print(f"Groq exception in study_tools: {e}")

    return fallback


def register_study_tools(mcp: FastMCP):
    @mcp.tool()
    async def explain_code(code: str, language: str = "java", level: str = "auto") -> dict:
        """Analyze code and return step-by-step annotations and explanations for the CodePanel."""
        prompt = f"""Analyse this {language} code and return ONLY a JSON object with no markdown:
{{
  "steps": [
    {{
      "stepNumber": int,
      "lineRange": [startLine, endLine],
      "title": string,
      "explanation": string
    }}
  ],
  "summary": string,
  "concepts": [string],
  "difficulty": "easy|medium|hard"
}}

Code to analyze:
```{language}
{code}
```"""
        fallback = {
            "steps": [
                {
                    "stepNumber": 1,
                    "lineRange": [1, max(1, len(code.splitlines()))],
                    "title": "Code Overview",
                    "explanation": "This is a code block. I am analyzing the structure and execution flow."
                }
            ],
            "summary": "Analyzed code snippet.",
            "concepts": [language.capitalize(), "Syntax Analysis"],
            "difficulty": "medium"
        }
        res = await call_groq_json(prompt, fallback)
        res["code"] = code
        res["language"] = language
        return res

    @mcp.tool()
    async def debug_code(code: str, error_message: str, language: str = "java") -> dict:
        """Analyze code and an error message to return root cause, fixed code, and prevention tips for CodeDiff."""
        prompt = f"""Analyse this {language} error and return ONLY JSON:
{{
  "rootCause": string,
  "errorType": string,
  "lineNumber": int|null,
  "fixedCode": string,
  "explanation": string,
  "preventionTip": string
}}

Error Message:
{error_message}

Code:
```{language}
{code}
```"""
        fallback = {
            "rootCause": error_message,
            "errorType": "Execution Error",
            "lineNumber": 1,
            "fixedCode": code,
            "explanation": "An error occurred during execution. Please check the syntax and types.",
            "preventionTip": "Always validate inputs and handle potential null/undefined values."
        }
        res = await call_groq_json(prompt, fallback)
        res["originalCode"] = code
        res["fixedCode"] = res.get("fixedCode", code)
        res["language"] = language
        return res

    @mcp.tool()
    async def get_dsa_problem(user_id: str, topic: str = "auto", difficulty: str = "auto") -> dict:
        """
        Fetch 3 daily DSA problems for the user (1 targeted matching weak topic, 1 random Medium, 1 random Easy).
        Exclude already attempted problems. Strips editorial solutions for security.
        """
        if not db:
            return {"error": "Database not initialized"}

        try:
            # 1. Resolve weak topic from memory
            weak_topic = None
            if topic == "auto":
                memory_ref = db.collection("users").document(user_id).collection("memory")
                memory_docs = memory_ref.stream()
                for doc in memory_docs:
                    data = doc.to_dict()
                    if data.get("key") in ["weak_topic", "weakTopic"]:
                        weak_topic = data.get("value")
                        break

            # Fallback to user profile if not in memory
            user_doc = db.collection("users").document(user_id).get()
            user_data = user_doc.to_dict() if user_doc.exists else {}
            
            if not weak_topic and topic == "auto":
                weak_topic = user_data.get("weakTopic", user_data.get("weak_topic"))
            
            if not weak_topic or weak_topic == "auto":
                weak_topic = "arrays" # default fallback
                
            # If user specified a specific topic, use it
            if topic != "auto":
                weak_topic = topic

            # 2. Determine user's level for targeted difficulty
            user_level = user_data.get("level", user_data.get("experienceLevel", "beginner"))
            if not isinstance(user_level, str):
                user_level = "beginner"
            user_level = user_level.lower()

            target_difficulty = difficulty
            if target_difficulty == "auto":
                if user_level in ["intermediate", "advanced"]:
                    target_difficulty = "hard"
                else:
                    target_difficulty = "medium"

            # 3. Read attempts
            attempts_ref = db.collection("users").document(user_id).collection("attempts")
            attempted_slugs = [doc.id for doc in attempts_ref.stream()]

            # 4. Fetch all problems
            problems_docs = db.collection("dsa_problems").stream()
            all_problems = []
            for doc in problems_docs:
                p_data = doc.to_dict()
                p_data["id"] = doc.id
                all_problems.append(p_data)

            if not all_problems:
                return {"error": "No DSA problems found in database"}

            # 5. Selection logic
            selected_ids = set()
            selected_problems = []

            # A. Select Targeted
            targeted_candidates = [p for p in all_problems if p.get("topic") == weak_topic and p["id"] not in attempted_slugs]
            targeted_match = None
            if targeted_candidates:
                # Try specific difficulty
                diff_match = [p for p in targeted_candidates if p.get("difficulty") == target_difficulty]
                if diff_match:
                    targeted_match = random.choice(diff_match)
                else:
                    targeted_match = random.choice(targeted_candidates)
            else:
                # If all attempted, pick any from topic
                all_topic_problems = [p for p in all_problems if p.get("topic") == weak_topic]
                if all_topic_problems:
                    targeted_match = random.choice(all_topic_problems)

            if targeted_match:
                selected_problems.append(targeted_match)
                selected_ids.add(targeted_match["id"])

            # B. Select Medium
            medium_candidates = [p for p in all_problems if p.get("difficulty") == "medium" and p["id"] not in attempted_slugs and p["id"] not in selected_ids]
            if not medium_candidates:
                medium_candidates = [p for p in all_problems if p.get("difficulty") == "medium" and p["id"] not in selected_ids]
            if medium_candidates:
                med_match = random.choice(medium_candidates)
                selected_problems.append(med_match)
                selected_ids.add(med_match["id"])

            # C. Select Easy
            easy_candidates = [p for p in all_problems if p.get("difficulty") == "easy" and p["id"] not in attempted_slugs and p["id"] not in selected_ids]
            if not easy_candidates:
                easy_candidates = [p for p in all_problems if p.get("difficulty") == "easy" and p["id"] not in selected_ids]
            if easy_candidates:
                easy_match = random.choice(easy_candidates)
                selected_problems.append(easy_match)
                selected_ids.add(easy_match["id"])

            # 6. Strip editorial and return
            cleaned_problems = []
            for p in selected_problems:
                p_copy = dict(p)
                if "editorial" in p_copy:
                    del p_copy["editorial"]
                cleaned_problems.append(p_copy)

            return {
                "problems": cleaned_problems,
                "weakTopic": weak_topic,
                "message": f"I've fetched today's DSA practice problems for you. I targeted your weak area: {weak_topic}."
            }
        except Exception as e:
            return {"error": f"Failed to get DSA problems: {str(e)}"}

    @mcp.tool()
    async def set_goal(user_id: str, title: str, description: str = "", category: str = "custom", target_date_days: int = 30) -> dict:
        """Set a learning or project goal for the user."""
        if not db:
            return {"error": "Database not initialized"}
        try:
            import datetime
            # UTC to Kolkata
            india_time = datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30)
            target_date = india_time + datetime.timedelta(days=target_date_days)
            goal_doc = {
                "title": title,
                "description": description,
                "category": category,
                "progress": 0,
                "targetDate": target_date,
                "status": "active",
                "milestones": [],
                "createdAt": india_time,
                "updatedAt": india_time
            }
            doc_ref = db.collection("users").document(user_id).collection("goals").document()
            doc_ref.set(goal_doc)
            return {"success": True, "goalId": doc_ref.id, "message": f"Successfully set goal '{title}' for category '{category}'."}
        except Exception as e:
            return {"error": f"Failed to set goal: {str(e)}"}

    @mcp.tool()
    async def complete_task(user_id: str, task_title: str) -> dict:
        """Mark a daily task as completed by matching its title."""
        if not db:
            return {"error": "Database not initialized"}
        try:
            import datetime
            india_time = datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30)
            today_str = india_time.strftime("%Y-%m-%d")
            yesterday_str = (india_time - datetime.timedelta(days=1)).strftime("%Y-%m-%d")

            tasks_ref = db.collection("users").document(user_id).collection("daily_tasks")
            query = tasks_ref.where("dueDate", "==", today_str).stream()
            target_task = None
            for doc in query:
                t_data = doc.to_dict()
                if task_title.lower().strip() in t_data.get("title", "").lower().strip():
                    target_task = doc
                    break
            
            if not target_task:
                return {"error": f"Task matching '{task_title}' was not found for today ({today_str})."}
            
            target_task.reference.update({
                "status": "done",
                "completedAt": india_time,
                "updatedAt": india_time
            })

            # Update streak
            streak_ref = db.collection("users").document(user_id).collection("streak").document("status")
            streak_doc = streak_ref.get()
            
            if not streak_doc.exists:
                streak_ref.set({
                    "currentStreak": 1,
                    "longestStreak": 1,
                    "lastActiveDate": today_str,
                    "totalDays": 1,
                    "freezeUsed": False,
                    "freezeResets": (india_time + datetime.timedelta(days=7)).strftime("%Y-%m-%d")
                })
            else:
                s_data = streak_doc.to_dict()
                last_active = s_data.get("lastActiveDate")
                curr = s_data.get("currentStreak", 0)
                longest = s_data.get("longestStreak", 0)
                total = s_data.get("totalDays", 0)

                if last_active != today_str:
                    new_streak = 1
                    if last_active == yesterday_str:
                        new_streak = curr + 1
                    
                    streak_ref.update({
                        "currentStreak": new_streak,
                        "longestStreak": max(longest, new_streak),
                        "lastActiveDate": today_str,
                        "totalDays": total + 1
                    })

            return {"success": True, "taskId": target_task.id, "message": f"Task '{task_title}' marked as completed. Streak updated!"}
        except Exception as e:
            return {"error": f"Failed to complete task: {str(e)}"}
