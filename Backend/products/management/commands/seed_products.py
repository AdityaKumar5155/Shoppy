from django.core.management.base import BaseCommand

from products.models import Product


SAMPLE_PRODUCTS = [
	{
		"name": "Wireless Headphones",
		"description": "Over‑ear wireless headphones with noise cancellation and 30‑hour battery.",
		"price": 99.99,
		"stock": 25,
	},
	{
		"name": "Mechanical Keyboard",
		"description": "Compact mechanical keyboard with RGB backlight and hot‑swappable switches.",
		"price": 79.90,
		"stock": 40,
	},
	{
		"name": "4K Monitor",
		"description": "27‑inch IPS 4K monitor ideal for productivity and creative work.",
		"price": 329.00,
		"stock": 10,
	},
	{
		"name": "USB‑C Hub",
		"description": "7‑in‑1 USB‑C hub with HDMI, USB‑A, SD, and Ethernet ports.",
		"price": 49.50,
		"stock": 60,
	},
	{
		"name": "Smartphone Stand",
		"description": "Adjustable aluminum stand for phones and small tablets.",
		"price": 15.99,
		"stock": 100,
	},
]


class Command(BaseCommand):
	help = "Seed the database with sample products"

	def handle(self, *args, **options):
		created_count = 0
		for data in SAMPLE_PRODUCTS:
			product, created = Product.objects.get_or_create(
				name=data["name"],
				defaults={
					"description": data["description"],
					"price": data["price"],
					"stock": data["stock"],
					"is_active": True,
				},
			)
			if created:
				created_count += 1

		self.stdout.write(self.style.SUCCESS(f"Seeded {created_count} products (idempotent)."))
