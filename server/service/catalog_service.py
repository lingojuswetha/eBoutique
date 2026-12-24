from entity.catalog import CatalogItem
from repository.catalog_repository import CatalogRepository

VALID_PART_TYPES = {'Front', 'Back', 'Hand', 'Bottom', 'Blouse', 'Skirt', 'Chunni', 'Full'}
VALID_STOCK_STATUS = {
    'In Stock',
    'Low Stock (Few Meters Left)',
    'Out of Stock',
    'New Arrival',
    'Bestseller'
}

class CatalogService:
    def __init__(self):
        self.repo = CatalogRepository()

    def list_items(self):
        items = self.repo.get_all()
        return [item.to_dict() for item in items]

    def get_item(self, item_id):
        item = self.repo.get_by_id(item_id)
        if not item:
            return None, "Catalog item not found"
        return item.to_dict(), None

    def add_item(self, data):
        name = (data.get("name") or "").strip()
        category = (data.get("category") or "").strip()
        price = data.get("price")

        if not name or not category or price is None:
            return None, "name, category, and price are required"

        try:
            price = float(price)
            if price < 0:
                return None, "price must be greater than or equal to 0"
        except ValueError:
            return None, "price must be a valid number"

        part_type = data.get("part_type") or "Full"
        if part_type not in VALID_PART_TYPES:
            return None, f"Invalid part_type. Allowed: {', '.join(sorted(VALID_PART_TYPES))}"

        stock_status = data.get("stock_status") or "In Stock"
        if stock_status not in VALID_STOCK_STATUS:
            return None, f"Invalid stock_status. Allowed: {', '.join(sorted(VALID_STOCK_STATUS))}"

        new_item = CatalogItem(
            name=name,
            category=category,
            price=price,
            part_type=part_type,
            dress_type=data.get("dress_type"),
            fabric=data.get("fabric"),
            color=data.get("color"),
            stock_status=stock_status,
            custom_tag=data.get("custom_tag"),
            description=data.get("description"),
            image_url=data.get("image_url"),
            gallery_json=data.get("gallery_json")
        )
        saved = self.repo.create(new_item)
        return saved.to_dict(), None