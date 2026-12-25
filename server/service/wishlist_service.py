from entity.wishlist import WishlistItem
from repository.wishlist_repository import WishlistRepository


class WishlistService:
    def __init__(self):
        self.repo = WishlistRepository()

    def list_wishlist(self, user_id=None):
        if user_id is not None:
            items = self.repo.get_by_user(user_id)
        else:
            items = self.repo.get_all()
        return [item.to_dict() for item in items]

    def add_to_wishlist(self, data):
        user_id = data.get("user_id")
        item_id = data.get("item_id")

        if user_id is None or item_id is None:
            return None, "user_id and item_id are required"

        try:
            user_id = int(user_id)
            item_id = int(item_id)
        except (ValueError, TypeError):
            return None, "user_id and item_id must be valid integers"

        existing = self.repo.find_existing(user_id, item_id)
        if existing:
            return existing.to_dict(), "Item is already in wishlist"

        saved = self.repo.create(WishlistItem(user_id=user_id, item_id=item_id))
        return saved.to_dict(), None

    def remove_from_wishlist(self, wishlist_id):
        deleted = self.repo.delete(wishlist_id)
        if not deleted:
            return False, "Wishlist item not found"
        return True, None