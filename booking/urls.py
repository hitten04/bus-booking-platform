from django.urls import path
from .views import (
    RouteListView,
    TripByRouteView,
    SeatByTripView,
    BookingCreateView,
    BookingListView,
)


urlpatterns = [
    path("routes/", RouteListView.as_view(), name="route-list"),
    path("routes/<int:route_id>/trips/", TripByRouteView.as_view(), name="trip-by-route"),
    path("trips/<int:trip_id>/seats/", SeatByTripView.as_view(), name="seat-by-trip"),
    path("bookings/", BookingListView.as_view(), name="booking-list"),
    path("book/", BookingCreateView.as_view(), name="booking-create"),
]
