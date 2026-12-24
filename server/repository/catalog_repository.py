import json
from config.config import get_db_connection
from entity.catalog import CatalogItem

class CatalogRepository:
    def get_all(self):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM catalog_items ORDER BY created_at DESC")
            rows = cursor.fetchall()
            return [CatalogItem(**row) for row in rows]
        finally:
            cursor.close()
            conn.close()

    def get_by_id(self, item_id):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM catalog_items WHERE item_id = %s", (item_id,))
            row = cursor.fetchone()
            return CatalogItem(**row) if row else None
        finally:
            cursor.close()
            conn.close()

    def create(self, item: CatalogItem):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            gallery_str = (
                json.dumps(item.gallery_json)
                if item.gallery_json is not None and not isinstance(item.gallery_json, str)
                else item.gallery_json
            )
            query = """
                INSERT INTO catalog_items (
                    name, category, part_type, dress_type, fabric, color,
                    price, stock_status, custom_tag, description, image_url, gallery_json
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            values = (
                item.name,
                item.category,
                item.part_type,
                item.dress_type,
                item.fabric,
                item.color,
                item.price,
                item.stock_status,
                item.custom_tag,
                item.description,
                item.image_url,
                gallery_str
            )
            cursor.execute(query, values)
            conn.commit()
            item.item_id = cursor.lastrowid
            return item
        finally:
            cursor.close()
            conn.close()