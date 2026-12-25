from config.config import get_db_connection
from entity.order import Order

class OrderRepository:
    def _row_to_entity(self, row):
        return Order(
            order_id=row["order_id"],
            user_id=row["user_id"],
            customer_name=row["customer_name"],
            delivery_mode=row["delivery_mode"],
            payment_mode=row["payment_mode"],
            upi_ref=row["upi_ref"],
            delivery_address=row["delivery_address"],
            status=row["status"],
            cancelled_by=row["cancelled_by"],
            cancel_reason=row["cancel_reason"],
            fabric_advance_paid=row["fabric_advance_paid"],
            total_amount=row["total_amount"],
            store_cash_received=row["store_cash_received"],
            via_appointment=row["via_appointment"],
            appointment_ref=row["appointment_ref"],
            appt_credit_approved=row["appt_credit_approved"],
            order_date=row["order_date"],
        )

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM orders ORDER BY order_date DESC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, order_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM orders WHERE order_id = %s", (order_id,))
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
                "SELECT * FROM orders WHERE user_id = %s ORDER BY order_date DESC",
                (user_id,),
            )
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def create(self, order):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            query = """
                INSERT INTO orders (
                    order_id, user_id, customer_name, delivery_mode, payment_mode,
                    upi_ref, delivery_address, status, cancelled_by, cancel_reason,
                    fabric_advance_paid, total_amount, store_cash_received,
                    via_appointment, appointment_ref, appt_credit_approved
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            values = (
                order.order_id,
                order.user_id,
                order.customer_name,
                order.delivery_mode,
                order.payment_mode,
                order.upi_ref,
                order.delivery_address,
                order.status,
                order.cancelled_by,
                order.cancel_reason,
                order.fabric_advance_paid,
                order.total_amount,
                1 if order.store_cash_received else 0,
                1 if order.via_appointment else 0,
                order.appointment_ref,
                1 if order.appt_credit_approved else 0,
            )
            cursor.execute(query, values)
            conn.commit()
            return self.get_by_id(order.order_id)
        finally:
            cursor.close()
            conn.close()

    def update_status(self, order_id, status, cancelled_by=None, cancel_reason=None):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            query = """
                UPDATE orders
                SET status = %s, cancelled_by = %s, cancel_reason = %s
                WHERE order_id = %s
            """
            cursor.execute(query, (status, cancelled_by, cancel_reason, order_id))
            conn.commit()
            return self.get_by_id(order_id)
        finally:
            cursor.close()
            conn.close()