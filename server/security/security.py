from werkzeug.security import generate_password_hash, check_password_hash


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(password: str, stored_password: str) -> bool:
    # Support existing plain-text passwords (like 'latha05') and hashed passwords
    if stored_password.startswith(("scrypt:", "pbkdf2:")):
        return check_password_hash(stored_password, password)
    return password == stored_password