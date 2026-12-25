class FabricRate:
    def __init__(self, fabric_name, price_per_meter, fabric_id=None):
        self.fabric_id = fabric_id
        self.fabric_name = fabric_name
        self.price_per_meter = float(price_per_meter)

    def to_dict(self):
        return {
            "fabric_id": self.fabric_id,
            "fabric_name": self.fabric_name,
            "price_per_meter": self.price_per_meter,
        }