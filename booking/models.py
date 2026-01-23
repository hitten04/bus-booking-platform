from django.db import models


class Route(models.Model):
    origin = models.CharField(max_length=100)
    destination = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.origin} → {self.destination}"


class Bus(models.Model):
    name = models.CharField(max_length=100)
    sleeper_berths = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.name


class Trip(models.Model):
    route = models.ForeignKey(Route, on_delete=models.CASCADE, related_name="trips")
    bus = models.ForeignKey(Bus, on_delete=models.CASCADE, related_name="trips")
    departure_time = models.DateTimeField()

    def __str__(self):
        return f"{self.route} @ {self.departure_time:%Y-%m-%d %H:%M}"

class Meal(models.Model):
    name = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    image = models.CharField(max_length=100, blank=True, default="")

    def __str__(self):
        return f"{self.name} ({self.price})"


Trip.add_to_class("meals", models.ManyToManyField(Meal, blank=True))


class Seat(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="seats")
    seat_number = models.CharField(max_length=10)
    is_booked = models.BooleanField(default=False)
    DECK_CHOICES = (("lower", "Lower"), ("upper", "Upper"))
    deck = models.CharField(max_length=5, choices=DECK_CHOICES, default="lower")

    class Meta:
        unique_together = ("trip", "seat_number")

    def __str__(self):
        return f"{self.seat_number} [{self.deck}] ({'booked' if self.is_booked else 'free'})"


class Booking(models.Model):
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]
    
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="bookings")
    seat = models.ForeignKey(Seat, on_delete=models.PROTECT, related_name="bookings")
    customer_name = models.CharField(max_length=120)
    customer_phone = models.CharField(max_length=20)
    customer_age = models.PositiveIntegerField(default=18)
    customer_gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='male')
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if self.seat.trip_id != self.trip_id:
            raise ValueError("Seat must belong to the same trip")
        if self.seat.is_booked:
            raise ValueError("Seat already booked")
        super().save(*args, **kwargs)
        self.seat.is_booked = True
        self.seat.save(update_fields=["is_booked"])

    def __str__(self):
        return f"{self.customer_name} - {self.seat.seat_number} - {self.trip}"
