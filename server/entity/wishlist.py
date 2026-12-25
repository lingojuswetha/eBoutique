from datetime import datetime


class WishlistItem:
    def __init__(self, user_id, item_id, wishlist_id=None, created_at=None):
        self.wishlist_id = wishlist_id
        self.user_id = user_id
        self.item_id = item_id
        self.created_at = created_at

    def to_dict(self):
        return {
            "wishlist_id": self.wishlist_id,
            "user_id": self.user_id,
            "item_id": self.item_id,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S")
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }