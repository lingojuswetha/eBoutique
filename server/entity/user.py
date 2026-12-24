from dataclasses import dataclass
from typing import Optional


@dataclass
class User:
    user_id: Optional[int] = None
    full_name: str = ""
    email: str = ""
    phone: str = ""
    password_hash: str = ""
    role: str = "customer"
    created_at: Optional[str] = None