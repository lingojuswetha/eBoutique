from config.config import get_db_connection
from entity.appointment import Appointment

class AppointmentRepository:
    def _row_to_entity(self, row):
        return Appointment(
            appt_id=row["appt_id"],
            user_id=row["user_id"],
            customer_name=row["customer_name"],
            appt_type=row["appt_type"],
            appt_date=row["appt_date"],
            time_slot=row["time_slot"],
            notes=row["notes"],
            fee=row["fee"],
            payment_mode=row["payment_mode"],
            upi_ref=row["upi_ref"],
            status=row["status"],
            cancel_reason=row["cancel_reason"],
            created_at=row["created_at"],
        )

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM appointments ORDER BY created_at DESC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, appt_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM appointments WHERE appt_id = %s", (appt_id,))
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
                "SELECT * FROM appointments WHERE user_id = %s ORDER BY created_at DESC",
                (user_id,),
            )
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def create(self, appt):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            query = """
                INSERT INTO appointments (
                    appt_id, user_id, customer_name, appt_type, appt_date,
                    time_slot, notes, fee, payment_mode, upi_ref, status, cancel_reason
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            values = (
                appt.appt_id,
                appt.user_id,
                appt.customer_name,
                appt.appt_type,
                appt.appt_date,
                appt.time_slot,
                appt.notes,
                appt.fee,
                appt.payment_mode,
                appt.upi_ref,
                appt.status,
                appt.cancel_reason,
            )
            cursor.execute(query, values)
            conn.commit()
            return self.get_by_id(appt.appt_id)
        finally:
            cursor.close()
            conn.close()

    def update_status(self, appt_id, status, cancel_reason=None):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            query = """
                UPDATE appointments
                SET status = %s, cancel_reason = %s
                WHERE appt_id = %s
            """
            cursor.execute(query, (status, cancel_reason, appt_id))
            conn.commit()
            return self.get_by_id(appt_id)
        finally:
            cursor.close()
            conn.close()