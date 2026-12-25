from entity.order_item import OrderItem
from repository.order_item_repository import OrderItemRepository

VALID_SIZE_MODES = {"standard", "custom"}


class OrderItemService:
    def __init__(self):
        self.repo = OrderItemRepository()

    def list_order_items(self, order_id=None):
        if order_id:
            items = self.repo.get_by_order(order_id)
        else:
            items = self.repo.get_all()
        return [item.to_dict() for item in items]

    def get_order_item(self, order_item_id):
        item = self.repo.get_by_id(order_item_id)
        if not item:
            return None, "Order item not found"
        return item.to_dict(), None

    def add_order_item(self, data):
        order_id = (data.get("order_id") or "").strip()
        item_name = (data.get("item_name") or "").strip()
        price = data.get("price")

        if not order_id or not item_name or price is None:
            return None, "order_id, item_name, and price are required"

        try:
            price = float(price)
            if price < 0:
                return None, "price must be greater than or equal to 0"
        except (ValueError, TypeError):
            return None, "price must be a valid number"

        try:
            fabric_advance = float(data.get("fabric_advance", 0.00))
        except (ValueError, TypeError):
            return None, "fabric_advance must be a valid number"

        size_mode = (data.get("size_mode") or "standard").strip().lower()
        if size_mode not in VALID_SIZE_MODES:
            return None, "Invalid size_mode. Allowed: standard, custom"

        new_item = OrderItem(
            order_id=order_id,
            item_name=item_name,
            dress_type=data.get("dress_type"),
            fabric=data.get("fabric"),
            color=data.get("color"),
            price=price,
            fabric_advance=fabric_advance,
            size_mode=size_mode,
            standard_size=data.get("standard_size"),
            measurements_json=data.get("measurements_json"),
            selected_parts_json=data.get("selected_parts_json"),
            custom_details=data.get("custom_details"),
        )
        saved = self.repo.create(new_item)
        return saved.to_dict(), None

    def delete_order_item(self, order_item_id):
        deleted = self.repo.delete(order_item_id)
        if not deleted:
            return False, "Order item not found"
        return True, None