from config.config import get_db_connection
from entity.wishlist import WishlistItem


class WishlistRepository:
    def _row_to_entity(self, row):
        return WishlistItem(
            wishlist_id=row["wishlist_id"],
            user_id=row["user_id"],
            item_id=row["item_id"],
            created_at=row["created_at"],
        )

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM wishlist ORDER BY created_at DESC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, wishlist_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM wishlist WHERE wishlist_id = %s", (wishlist_id,))
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def get_by_user(self, user_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM wishlist WHERE user_id = %s ORDER BY created_at DESC",
                (user_id,),
            )
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def find_existing(self, user_id, item_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM wishlist WHERE user_id = %s AND item_id = %s",
                (user_id, item_id),
            )
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def create(self, item):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                "INSERT INTO wishlist (user_id, item_id) VALUES (%s, %s)",
                (item.user_id, item.item_id),
            )
            conn.commit()
            return self.get_by_id(cursor.lastrowid)
        finally:
            cursor.close()
            conn.close()

    def delete(self, wishlist_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM wishlist WHERE wishlist_id = %s", (wishlist_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            cursor.close()
            conn.close()