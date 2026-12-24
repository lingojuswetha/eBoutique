import json

class CatalogItem:
    def __init__(
        self,
        name,
        category,
        price,
        item_id=None,
        part_type='Full',
        dress_type=None,
        fabric=None,
        color=None,
        stock_status='In Stock',
        custom_tag=None,
        description=None,
        image_url=None,
        gallery_json=None,
        created_at=None
    ):
        self.item_id = item_id
        self.name = name
        self.category = category
        self.part_type = part_type or 'Full'
        self.dress_type = dress_type
        self.fabric = fabric
        self.color = color
        self.price = float(price) if price is not None else 0.0
        self.stock_status = stock_status or 'In Stock'
        self.custom_tag = custom_tag
        self.description = description
        self.image_url = image_url
        self.gallery_json = gallery_json
        self.created_at = created_at

    def to_dict(self):
        gallery = self.gallery_json
        if isinstance(gallery, str):
            try:
                gallery = json.loads(gallery)
            except Exception:
                gallery = []

        return {
            "item_id": self.item_id,
            "name": self.name,
            "category": self.category,
            "part_type": self.part_type,
            "dress_type": self.dress_type,
            "fabric": self.fabric,
            "color": self.color,
            "price": float(self.price),
            "stock_status": self.stock_status,
            "custom_tag": self.custom_tag,
            "description": self.description,
            "image_url": self.image_url,
            "gallery_json": gallery if gallery is not None else [],
            "created_at": str(self.created_at) if self.created_at else None
        }