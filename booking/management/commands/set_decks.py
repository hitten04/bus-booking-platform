from django.core.management.base import BaseCommand
from booking.models import Trip, Seat


class Command(BaseCommand):
    help = "Normalize seat deck assignment: lower=1..half, upper=half+1..N for each trip"

    def handle(self, *args, **options):
        updated = 0
        for trip in Trip.objects.select_related("bus"):
            total = trip.bus.sleeper_berths or 0
            half = max(1, total // 2)
            seats = list(Seat.objects.filter(trip=trip).values("id", "seat_number", "deck"))
            for s in seats:
                try:
                    num = int("".join(ch for ch in s["seat_number"] if ch.isdigit()))
                except Exception:
                    num = 1
                target = "upper" if num > half else "lower"
                if s["deck"] != target:
                    Seat.objects.filter(id=s["id"]).update(deck=target)
                    updated += 1
        self.stdout.write(self.style.SUCCESS(f"Deck normalization complete. Updated {updated} seats."))
