from django.db.models import Prefetch
from django.shortcuts import render
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView, CreateAPIView
from .models import Route, Trip, Seat, Booking
from .serializers import (
    RouteSerializer,
    TripSerializer,
    SeatSerializer,
    BookingCreateSerializer,
    BookingSerializer,
)


class RouteListView(ListAPIView):
    queryset = Route.objects.all().order_by("origin", "destination")
    serializer_class = RouteSerializer


class TripByRouteView(ListAPIView):
    serializer_class = TripSerializer

    def get_queryset(self):
        route_id = self.kwargs["route_id"]
        return (
            Trip.objects.filter(route_id=route_id)
            .select_related("route", "bus")
            .order_by("departure_time")
        )


class SeatByTripView(ListAPIView):
    serializer_class = SeatSerializer

    def get_queryset(self):
        trip_id = self.kwargs["trip_id"]
        return Seat.objects.filter(trip_id=trip_id).order_by("seat_number")


class BookingCreateView(CreateAPIView):
    serializer_class = BookingCreateSerializer


class BookingListView(ListAPIView):
    serializer_class = BookingSerializer

    def get_queryset(self):
        return Booking.objects.select_related("trip__route", "trip__bus", "seat").order_by(
            "-created_at"
        )


def index(request):
    return render(request, "booking/index.html")
