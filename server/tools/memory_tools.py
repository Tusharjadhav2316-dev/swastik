
from fastmcp import FastMCP
import os
from datetime import datetime
from config import db
from firebase_admin import firestore

def register_memory_tools(mcp: FastMCP):
    @mcp.tool()
    async def remember_fact(user_id: str, key: str, value: str, category: str = "general") -> str:
        """
        Store a personal fact or memory about the user in Firestore.
        Example: remember_fact(user_id, "friend_name", "Rahul", "people")
        """
        if not db:
            return "Database not initialized"
            
        try:
            # Use auto-generated ID so we can store multiple facts about the same key
            doc_ref = db.collection("users").document(user_id).collection("memory").document()
            doc_ref.set({
                "key": key,
                "value": value,
                "category": category,
                "confidence": 1.0,
                "updatedAt": firestore.SERVER_TIMESTAMP
            })
            
            clean_key = key.replace('_', ' ')
            return f"I have saved the fact about {clean_key} to your permanent memory."
        except Exception as e:
            return f"Failed to store memory: {e}"

    @mcp.tool()
    async def recall_memory(user_id: str) -> str:
        """
        Retrieve all stored memories and facts for the user.
        Used to inject context into the chat system.
        """
        if not db:
            return "Database not initialized"
            
        try:
            docs = db.collection("users").document(user_id).collection("memory").stream()
            memories = []
            for doc in docs:
                data = doc.to_dict()
                clean_key = data.get('key', '').replace('_', ' ')
                memories.append(f"- {clean_key}: {data.get('value', '')}")
            
            if not memories:
                return "I don't have any memories stored for you yet."
                
            return "Here is what I remember about you:\n" + "\n".join(memories)
        except Exception as e:
            return f"Failed to recall memory: {e}"
