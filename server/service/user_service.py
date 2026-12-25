from werkzeug.security import check_password_hash

# Inside your login method, replace the check_password_hash(...) line with:
stored_pwd = user.password_hash or ""
is_valid = False

if stored_pwd.startswith(("pbkdf2:", "scrypt:", "$2b$")):
    is_valid = check_password_hash(stored_pwd, password)
else:
    is_valid = (stored_pwd == password)

if not is_valid:
    return None, "Invalid email/phone or password."