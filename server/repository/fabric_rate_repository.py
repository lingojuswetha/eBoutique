from config.config import get_db_connection
from entity.fabric_rate import FabricRate


class FabricRateRepository:
    def _row_to_entity(self, row):
        return FabricRate(
            fabric_id=row["fabric_id"],
            fabric_name=row["fabric_name"],
            price_per_meter=row["price_per_meter"],
        )

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM fabric_rates ORDER BY fabric_name ASC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, fabric_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM fabric_rates WHERE fabric_id = %s", (fabric_id,))
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def get_by_name(self, fabric_name):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM fabric_rates WHERE LOWER(fabric_name) = LOWER(%s)",
                (fabric_name,),
            )
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def create(self, fabric):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                "INSERT INTO fabric_rates (fabric_name, price_per_meter) VALUES (%s, %s)",
                (fabric.fabric_name, fabric.price_per_meter),
            )
            conn.commit()
            return self.get_by_id(cursor.lastrowid)
        finally:
            cursor.close()
            conn.close()

    def update(self, fabric_id, price_per_meter):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                "UPDATE fabric_rates SET price_per_meter = %s WHERE fabric_id = %s",
                (price_per_meter, fabric_id),
            )
            conn.commit()
            return self.get_by_id(fabric_id)
        finally:
            cursor.close()
            conn.close()

    def delete(self, fabric_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM fabric_rates WHERE fabric_id = %s", (fabric_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            cursor.close()
            conn.close()