from app.database.db import get_db_connection
from app.entity.user import User


class UserRepository:
    def find_by_identifier(self, identifier: str):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            query = """
                SELECT user_id, full_name, email, phone, password_hash, role, created_at
                FROM users
                WHERE full_name = %s OR email = %s OR phone = %s
                LIMIT 1
            """
            cursor.execute(query, (identifier, identifier, identifier))
            row = cursor.fetchone()
            if not row:
                return None
            return User(
                user_id=row["user_id"],
                full_name=row["full_name"],
                email=row["email"],
                phone=row["phone"],
                password_hash=row["password_hash"],
                role=row["role"],
                created_at=str(row["created_at"]) if row["created_at"] else None,
            )
        finally:
            cursor.close()
            conn.close()

    def create_user(self, user: User) -> int:
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            query = """
                INSERT INTO users (full_name, email, phone, password_hash, role)
                VALUES (%s, %s, %s, %s, %s)
            """
            cursor.execute(
                query,
                (user.full_name, user.email, user.phone, user.password_hash, user.role),
            )
            conn.commit()
            return cursor.lastrowid
        finally:
            cursor.close()
            conn.close()
            def get_all_users(self):
    db = self.get_connection()  # or your existing DB helper
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT user_id, full_name, email, phone, role, created_at FROM users")
    rows = cursor.fetchall()
    cursor.close()
    db.close()
    return rows