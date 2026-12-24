from dataclasses import dataclass
from typing import Optional


@dataclass
class RegisterRequestDTO:
    full_name: str
    email: str
    phone: str
    password: str


@dataclass
class LoginRequestDTO:
    identifier: str  # full_name, email, or phone
    password: str


@dataclass
class UserResponseDTO:
    user_id: int
    full_name: str
    email: str
    phone: str
    role: str
    created_at: Optional[str] = None