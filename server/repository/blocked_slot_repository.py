from config.config import get_db_connection
from entity.blocked_slot import BlockedSlot


class BlockedSlotRepository:
    def _row_to_entity(self, row):
        return BlockedSlot(
            block_id=row["block_id"],
            block_date=row["block_date"],
            time_slot=row["time_slot"],
            reason=row["reason"],
            created_at=row["created_at"],
        )

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM blocked_slots ORDER BY block_date ASC, time_slot ASC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, block_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM blocked_slots WHERE block_id = %s", (block_id,))
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def get_by_date(self, block_date):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM blocked_slots WHERE block_date = %s ORDER BY time_slot ASC",
                (block_date,),
            )
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def create(self, slot):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                "INSERT INTO blocked_slots (block_date, time_slot, reason) VALUES (%s, %s, %s)",
                (slot.block_date, slot.time_slot, slot.reason),
            )
            conn.commit()
            return self.get_by_id(cursor.lastrowid)
        finally:
            cursor.close()
            conn.close()

    def delete(self, block_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM blocked_slots WHERE block_id = %s", (block_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            cursor.close()
            conn.close()