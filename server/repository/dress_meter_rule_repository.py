from config.config import get_db_connection
from entity.dress_meter_rule import DressMeterRule


class DressMeterRuleRepository:
    def _row_to_entity(self, row):
        return DressMeterRule(
            rule_id=row["rule_id"],
            dress_type=row["dress_type"],
            required_meters=row["required_meters"],
            base_stitching_fee=row["base_stitching_fee"],
        )

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM dress_meter_rules ORDER BY dress_type ASC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, rule_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM dress_meter_rules WHERE rule_id = %s", (rule_id,))
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def get_by_dress_type(self, dress_type):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM dress_meter_rules WHERE LOWER(dress_type) = LOWER(%s)",
                (dress_type,),
            )
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def create(self, rule):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                """
                INSERT INTO dress_meter_rules (dress_type, required_meters, base_stitching_fee)
                VALUES (%s, %s, %s)
                """,
                (rule.dress_type, rule.required_meters, rule.base_stitching_fee),
            )
            conn.commit()
            return self.get_by_id(cursor.lastrowid)
        finally:
            cursor.close()
            conn.close()

    def update(self, rule_id, required_meters, base_stitching_fee):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                """
                UPDATE dress_meter_rules
                SET required_meters = %s, base_stitching_fee = %s
                WHERE rule_id = %s
                """,
                (required_meters, base_stitching_fee, rule_id),
            )
            conn.commit()
            return self.get_by_id(rule_id)
        finally:
            cursor.close()
            conn.close()

    def delete(self, rule_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM dress_meter_rules WHERE rule_id = %s", (rule_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            cursor.close()
            conn.close()