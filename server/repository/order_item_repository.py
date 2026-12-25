import json
from config.config import get_db_connection
from entity.order_item import OrderItem


class OrderItemRepository:
    def _row_to_entity(self, row):
        return OrderItem(
            order_item_id=row["order_item_id"],
            order_id=row["order_id"],
            item_name=row["item_name"],
            dress_type=row["dress_type"],
            fabric=row["fabric"],
            color=row["color"],
            price=row["price"],
            fabric_advance=row["fabric_advance"],
            size_mode=row["size_mode"],
            standard_size=row["standard_size"],
            measurements_json=row["measurements_json"],
            selected_parts_json=row["selected_parts_json"],
            custom_details=row["custom_details"],
        )

    def _to_json_str(self, value):
        if value is None:
            return None
        if isinstance(value, (dict, list)):
            return json.dumps(value)
        return value

    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM order_items ORDER BY order_item_id DESC")
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, order_item_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM order_items WHERE order_item_id = %s",
                (order_item_id,),
            )
            row = cursor.fetchone()
            return self._row_to_entity(row) if row else None
        finally:
            cursor.close()
            conn.close()

    def get_by_order(self, order_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT * FROM order_items WHERE order_id = %s ORDER BY order_item_id ASC",
                (order_id,),
            )
            rows = cursor.fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def create(self, item):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            query = """
                INSERT INTO order_items (
                    order_id, item_name, dress_type, fabric, color,
                    price, fabric_advance, size_mode, standard_size,
                    measurements_json, selected_parts_json, custom_details
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            values = (
                item.order_id,
                item.item_name,
                item.dress_type,
                item.fabric,
                item.color,
                item.price,
                item.fabric_advance,
                item.size_mode,
                item.standard_size,
                self._to_json_str(item.measurements_json),
                self._to_json_str(item.selected_parts_json),
                item.custom_details,
            )
            cursor.execute(query, values)
            conn.commit()
            return self.get_by_id(cursor.lastrowid)
        finally:
            cursor.close()
            conn.close()

    def delete(self, order_item_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                "DELETE FROM order_items WHERE order_item_id = %s",
                (order_item_id,),
            )
            conn.commit()
            return cursor.rowcount > 0
        finally:
            cursor.close()
            conn.close()