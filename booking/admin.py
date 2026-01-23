from django.contrib import admin
from .models import Route, Bus, Trip, Seat, Booking, Meal


@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ("origin", "destination")
    search_fields = ("origin", "destination")


@admin.register(Bus)
class BusAdmin(admin.ModelAdmin):
    list_display = ("name", "sleeper_berths")
    search_fields = ("name",)


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ("route", "bus", "departure_time")
    list_filter = ("route", "bus", "departure_time")


@admin.register(Seat)
class SeatAdmin(admin.ModelAdmin):
    list_display = ("trip", "seat_number", "is_booked")
    list_filter = ("trip", "is_booked")
    search_fields = ("seat_number",)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("trip", "seat", "customer_name", "customer_phone", "created_at")
    list_filter = ("trip", "created_at")
    search_fields = ("customer_name", "customer_phone")


@admin.register(Meal)
class MealAdmin(admin.ModelAdmin):
    list_display = ("name", "price")
    search_fields = ("name",)
