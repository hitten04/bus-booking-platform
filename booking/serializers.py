from rest_framework import serializers
from .models import Route, Bus, Trip, Seat, Booking, Meal


class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = ["id", "origin", "destination"]


class BusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bus
        fields = ["id", "name", "sleeper_berths"]


class TripSerializer(serializers.ModelSerializer):
    route = RouteSerializer(read_only=True)
    bus = BusSerializer(read_only=True)
    class MealSerializer(serializers.ModelSerializer):
        class Meta:
            model = Meal
            fields = ["id", "name", "price", "image"]
    meals = MealSerializer(many=True, read_only=True)

    class Meta:
        model = Trip
        fields = ["id", "route", "bus", "departure_time", "meals"]


class SeatSerializer(serializers.ModelSerializer):
    deck = serializers.SerializerMethodField()

    class Meta:
        model = Seat
        fields = ["id", "seat_number", "is_booked", "deck"]

    def get_deck(self, obj):
        if obj.deck:
            return obj.deck
        # Fallback inference from seat number and bus berths
        try:
            n = int("".join(ch for ch in obj.seat_number if ch.isdigit()))
            half = max(1, obj.trip.bus.sleeper_berths // 2)
            return "upper" if n > half else "lower"
        except Exception:
            return "lower"


class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ["trip", "seat", "customer_name", "customer_phone", "customer_age", "customer_gender"]

    def validate(self, attrs):
        trip = attrs["trip"]
        seat = attrs["seat"]
        if seat.trip_id != trip.id:
            raise serializers.ValidationError("Seat must belong to selected trip")
        if seat.is_booked:
            raise serializers.ValidationError("Seat already booked")
        return attrs


class BookingSerializer(serializers.ModelSerializer):
    seat = SeatSerializer(read_only=True)
    trip = TripSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = ["id", "trip", "seat", "customer_name", "customer_phone", "customer_age", "customer_gender", "created_at"]
