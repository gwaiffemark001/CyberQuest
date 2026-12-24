"""Reference snippets for secure SQL, authorization and output handling.
The runnable target exposes /fixed/* routes in app.py; this file keeps the core
correct patterns in one place for code review and tests.
"""
from html import escape
import sqlite3


def search_profiles(connection: sqlite3.Connection, user_input: str):
    """Keep SQL structure separate from untrusted values."""
    return connection.execute(
        "SELECT id, username, department FROM profiles WHERE username LIKE ?",
        (f"%{user_input}%",),
    ).fetchall()


def may_read_profile(actor: str, owner: str, is_admin: bool = False) -> bool:
    """A real application obtains actor from a verified session, never from a query string."""
    return actor == owner or is_admin


def render_text_context(user_value: str) -> str:
    """Encode data for an HTML text context; use framework autoescaping where possible."""
    return escape(user_value)
