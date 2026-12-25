import json


class OrderItem:
    def __init__(
        self,
        order_id,
        item_name,
        price,
        order_item_id=None,
        dress_type=None,
        fabric=None,
        color=None,
        fabric_advance=0.00,
        size_mode="standard",
        standard_size=None,
        measurements_json=None,
        selected_parts_json=None,
        custom_details=None,
    ):
        self.order_item_id = order_item_id
        self.order_id = order_id
        self.item_name = item_name
        self.dress_type = dress_type
        self.fabric = fabric
        self.color = color
        self.price = float(price)
        self.fabric_advance = float(fabric_advance) if fabric_advance is not None else 0.00
        self.size_mode = size_mode or "standard"
        self.standard_size = standard_size
        self.measurements_json = self._parse_json(measurements_json)
        self.selected_parts_json = self._parse_json(selected_parts_json)
        self.custom_details = custom_details

    def _parse_json(self, value):
        if isinstance(value, str):
            try:
                return json.loads(value)
            except (ValueError, TypeError):
                return value
        return value

    def to_dict(self):
        return {
            "order_item_id": self.order_item_id,
            "order_id": self.order_id,
            "item_name": self.item_name,
            "dress_type": self.dress_type,
            "fabric": self.fabric,
            "color": self.color,
            "price": self.price,
            "fabric_advance": self.fabric_advance,
            "size_mode": self.size_mode,
            "standard_size": self.standard_size,
            "measurements_json": self.measurements_json,
            "selected_parts_json": self.selected_parts_json,
            "custom_details": self.custom_details,
        }