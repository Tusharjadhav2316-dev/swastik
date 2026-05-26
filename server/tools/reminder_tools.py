import re
from fastmcp import FastMCP
from datetime import datetime, timedelta, timezone
import dateutil.parser
from config import db
from firebase_admin import firestore

IST = timezone(timedelta(hours=5, minutes=30))

def parse_relative_time(datetime_str: str, now_ist: datetime) -> datetime:
    text = datetime_str.lower().strip()
    
    # 1. "X minutes from now", "in X minutes/mins", "after X minutes", etc.
    in_mins_match = re.search(r'(?:in|after)?\s*(\d+)\s*(?:minute|min)s?\s*(?:from now|later)?', text)
    if in_mins_match:
        mins = int(in_mins_match.group(1))
        return now_ist + timedelta(minutes=mins)
        
    # 2. "X hours from now", "in X hours/hrs", "after X hours", etc.
    in_hours_match = re.search(r'(?:in|after)?\s*(\d+)\s*(?:hour|hr)s?\s*(?:from now|later)?', text)
    if in_hours_match:
        hours = int(in_hours_match.group(1))
        return now_ist + timedelta(hours=hours)
        
    # 3. "X days from now", "in X days", etc.
    in_days_match = re.search(r'(?:in|after)?\s*(\d+)\s*days?\s*(?:from now|later)?', text)
    if in_days_match:
        days = int(in_days_match.group(1))
        return now_ist + timedelta(days=days)
        
    # Tomorrow base datetime
    tomorrow = now_ist + timedelta(days=1)
    
    # 4. "tomorrow morning/afternoon/evening/night"
    if 'tomorrow' in text:
        if 'morning' in text:
            return tomorrow.replace(hour=9, minute=0, second=0, microsecond=0)
        if 'afternoon' in text:
            return tomorrow.replace(hour=14, minute=0, second=0, microsecond=0)
        if 'evening' in text:
            return tomorrow.replace(hour=18, minute=0, second=0, microsecond=0)
        if 'night' in text:
            return tomorrow.replace(hour=21, minute=0, second=0, microsecond=0)
            
        # "tomorrow at X"
        at_match = re.search(r'tomorrow\s+at\s+(\d+)(?::(\d+))?\s*(am|pm)?', text)
        if at_match:
            hours = int(at_match.group(1))
            minutes = int(at_match.group(2)) if at_match.group(2) else 0
            ampm = at_match.group(3)
            if ampm == 'pm' and hours < 12:
                hours += 12
            elif ampm == 'am' and hours == 12:
                hours = 0
            return tomorrow.replace(hour=hours, minute=minutes, second=0, microsecond=0)
            
        # Default tomorrow at 9am
        return tomorrow.replace(hour=9, minute=0, second=0, microsecond=0)
        
    # 5. "today at X" or just "at X"
    today_match = re.search(r'(?:today\s+)?at\s+(\d+)(?::(\d+))?\s*(am|pm)?', text)
    if today_match:
        hours = int(today_match.group(1))
        minutes = int(today_match.group(2)) if today_match.group(2) else 0
        ampm = today_match.group(3)
        if ampm == 'pm' and hours < 12:
            hours += 12
        elif ampm == 'am' and hours == 12:
            hours = 0
            
        target = now_ist.replace(hour=hours, minute=minutes, second=0, microsecond=0)
        if target < now_ist:
            target += timedelta(days=1)
        return target
        
    # 6. Just time e.g. "6pm" or "18:00"
    time_match = re.search(r'^(\d+)(?::(\d+))?\s*(am|pm)?$', text)
    if time_match:
        hours = int(time_match.group(1))
        minutes = int(time_match.group(2)) if time_match.group(2) else 0
        ampm = time_match.group(3)
        if ampm == 'pm' and hours < 12:
            hours += 12
        elif ampm == 'am' and hours == 12:
            hours = 0
            
        target = now_ist.replace(hour=hours, minute=minutes, second=0, microsecond=0)
        if target < now_ist:
            target += timedelta(days=1)
        return target

    # Fallback to standard parsing if none match
    parsed = dateutil.parser.parse(datetime_str, default=now_ist)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=IST)
    return parsed

def register_reminder_tools(mcp: FastMCP):
    @mcp.tool()
    async def set_reminder(user_id: str, title: str, datetime_str: str, repeat: str = "none") -> str:
        """
        Set a reminder for the user.
        datetime_str can be absolute or relative (e.g. '2026-05-13 18:00', 'in 10 minutes').
        """
        if not db:
            return "Database not initialized"
            
        try:
            now_ist = datetime.now(IST)
            remind_at = parse_relative_time(datetime_str, now_ist)
            
            # If naive, make it IST
            if remind_at.tzinfo is None:
                remind_at = remind_at.replace(tzinfo=IST)
                
            if remind_at < now_ist and "today" not in datetime_str.lower() and "in" not in datetime_str.lower():
                remind_at += timedelta(days=1)

            reminder_data = {
                "title": title,
                "remindAt": remind_at,
                "status": "pending",
                "repeat": repeat,
                "createdAt": firestore.SERVER_TIMESTAMP
            }
            
            doc_ref = db.collection("users").document(user_id).collection("reminders").document()
            doc_ref.set(reminder_data)
            
            return f"I have scheduled the reminder '{title}' for {remind_at.strftime('%I:%M %p on %b %d')}."
        except Exception as e:
            return f"Failed to set reminder: {e}"

    @mcp.tool()
    async def get_reminders(user_id: str) -> str:
        """
        Fetch all pending reminders for the user.
        """
        if not db:
            return "Database not initialized"
            
        try:
            # Only get pending reminders
            docs = db.collection("users").document(user_id).collection("reminders") \
                .where("status", "==", "pending") \
                .order_by("remindAt") \
                .stream()
            
            reminders = []
            for doc in docs:
                data = doc.to_dict()
                dt = data.get('remindAt')
                if isinstance(dt, str):
                    dt = dateutil.parser.parse(dt)
                
                if dt is None:
                    continue
                    
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=IST)
                else:
                    dt = dt.astimezone(IST)
                time_str = dt.strftime('%I:%M %p on %b %d')
                reminders.append(f"- {data['title']} at {time_str}")
                
            if not reminders:
                return "You have no pending reminders, boss."
                
            return "Here are your pending reminders:\n" + "\n".join(reminders)
        except Exception as e:
            return f"Failed to get reminders: {e}"
