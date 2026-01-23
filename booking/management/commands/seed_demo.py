from datetime import datetime, timedelta
from django.core.management.base import BaseCommand
from django.utils.timezone import make_aware
from booking.models import Route, Bus, Trip, Seat, Meal


class Command(BaseCommand):
    help = "Seed demo data: routes, buses, trips, seats, meals"

    def handle(self, *args, **options):
        created = {"routes": 0, "buses": 0, "trips": 0, "seats": 0, "meals": 0, "links": 0}

        # Routes
        routes = [
            ("Ahmedabad", "Mumbai"),
            ("Surat", "Pune"),
            ("Vadodara", "Bengaluru"),
            ("Rajkot", "Udaipur"),
            ("Jaipur", "Delhi"),
        ]
        route_objs = []
        for origin, destination in routes:
            obj, was_created = Route.objects.get_or_create(origin=origin, destination=destination)
            route_objs.append(obj)
            created["routes"] += int(was_created)

        # Buses
        buses = [
            ("BlueLine Sleeper", 24),
            ("RedExpress Sleeper", 30),
            ("GreenComfort Sleeper", 28),
        ]
        bus_objs = []
        for name, berths in buses:
            obj, was_created = Bus.objects.get_or_create(name=name, defaults={"sleeper_berths": berths})
            # update berths if different
            if not was_created and obj.sleeper_berths != berths:
                obj.sleeper_berths = berths
                obj.save(update_fields=["sleeper_berths"])
            bus_objs.append(obj)
            created["buses"] += int(was_created)

        # Meals - Expanded menu with more variety
        meals = [
            # Beverages
            ("Water Bottle", 20.0, "water_bottle.png"),
            ("Tea/Coffee", 30.0, "tea_coffee.png"),
            ("Fresh Lime Water", 35.0, "lime_water.png"),
            ("Masala Chai", 25.0, "masala_chai.png"),
            ("Cold Coffee", 45.0, "cold_coffee.png"),
            ("Fresh Juice", 50.0, "fresh_juice.png"),
            
            # Light Snacks & Poha Varieties
            ("Veg Sandwich", 80.0, "veg_sandwich.png"),
            ("Club Sandwich", 120.0, "club_sandwich.png"),
            ("Samosa (2 pcs)", 40.0, "samosa.png"),
            ("Pakora Plate", 60.0, "pakora.png"),
            ("Bhel Puri", 55.0, "bhel_puri.png"),
            ("Pav Bhaji", 85.0, "pav_bhaji.png"),
            ("Kanda Poha", 45.0, "kanda_poha.png"),
            ("Batata Poha", 50.0, "batata_poha.png"),
            ("Indori Poha", 55.0, "indori_poha.png"),
            ("Dadpe Poha", 40.0, "dadpe_poha.png"),
            ("Aval Upma", 48.0, "aval_upma.png"),
            
            # Main Meals
            ("Veg Thali", 180.0, "veg_thali.png"),
            ("Non-Veg Thali", 250.0, "nonveg_thali.png"),
            ("Chicken Biryani", 220.0, "chicken_biryani.png"),
            ("Mutton Biryani", 280.0, "mutton_biryani.png"),
            ("Veg Biryani", 160.0, "veg_biryani.png"),
            ("Paneer Tikka", 180.0, "paneer_tikka.png"),
            ("Chicken Tikka", 200.0, "chicken_tikka.png"),
            ("Fish Curry Rice", 240.0, "fish_curry.png"),
            
            # South Indian & Dosa Varieties
            ("Plain Dosa", 60.0, "plain_dosa.png"),
            ("Masala Dosa", 70.0, "masala_dosa.png"),
            ("Mysore Masala Dosa", 80.0, "mysore_dosa.png"),
            ("Rava Dosa", 75.0, "rava_dosa.png"),
            ("Onion Dosa", 65.0, "onion_dosa.png"),
            ("Cheese Dosa", 90.0, "cheese_dosa.png"),
            ("Paneer Dosa", 85.0, "paneer_dosa.png"),
            ("Schezwan Dosa", 95.0, "schezwan_dosa.png"),
            ("Paper Dosa", 100.0, "paper_dosa.png"),
            ("Idli Sambar", 60.0, "idli_sambar.png"),
            ("Vada Sambar", 65.0, "vada_sambar.png"),
            ("Uthappam", 75.0, "uthappam.png"),
            ("Curd Rice", 50.0, "curd_rice.png"),
            
            # North Indian
            ("Chole Bhature", 90.0, "chole_bhature.png"),
            ("Rajma Rice", 85.0, "rajma_rice.png"),
            ("Dal Makhani", 95.0, "dal_makhani.png"),
            ("Butter Chicken", 230.0, "butter_chicken.png"),
            ("Palak Paneer", 140.0, "palak_paneer.png"),
            
            # International & Pizza Varieties
            ("Pasta Meal", 150.0, "pasta_meal.png"),
            ("Fried Rice", 110.0, "fried_rice.png"),
            ("Noodles", 100.0, "noodles.png"),
            ("Margherita Pizza", 120.0, "margherita_pizza.png"),
            ("Pepperoni Pizza", 150.0, "pepperoni_pizza.png"),
            ("Veggie Supreme Pizza", 140.0, "veggie_pizza.png"),
            ("Chicken BBQ Pizza", 180.0, "bbq_pizza.png"),
            ("Paneer Tikka Pizza", 160.0, "paneer_pizza.png"),
            ("Mushroom Pizza", 130.0, "mushroom_pizza.png"),
            ("Cheese Burst Pizza", 170.0, "cheese_burst_pizza.png"),
            ("Corn & Capsicum Pizza", 125.0, "corn_pizza.png"),
            ("Pizza Slice", 80.0, "pizza_slice.png"),
            ("Burger Combo", 130.0, "burger_combo.png"),
            
            # Desserts
            ("Chocolate Cake", 90.0, "chocolate_cake.png"),
            ("Gulab Jamun", 45.0, "gulab_jamun.png"),
            ("Ice Cream Cup", 40.0, "ice_cream.png"),
            ("Fruit Platter", 120.0, "fruit_platter.png"),
            ("Kulfi", 35.0, "kulfi.png"),
            ("Rasgulla", 50.0, "rasgulla.png"),
        ]
        meal_objs = []
        for name, price, image_name in meals:
            obj, was_created = Meal.objects.get_or_create(name=name, defaults={"price": price, "image": image_name})
            # update price and image if changed
            if not was_created:
                update_fields = []
                if obj.price != price:
                    obj.price = price
                    update_fields.append("price")
                if obj.image != image_name:
                    obj.image = image_name
                    update_fields.append("image")
                if update_fields:
                    obj.save(update_fields=update_fields)
            meal_objs.append(obj)
            created["meals"] += int(was_created)

        # Trips per route
        now = make_aware(datetime.now())
        trip_objs = []
        for idx, route in enumerate(route_objs):
            for j in range(2):
                dep = now + timedelta(days=idx + j + 1, hours=19)  # evening departures
                bus = bus_objs[(idx + j) % len(bus_objs)]
                trip, was_created = Trip.objects.get_or_create(
                    route=route, bus=bus, departure_time=dep
                )
                trip_objs.append(trip)
                created["trips"] += int(was_created)
                # attach meals
                attach = [meal_objs[(idx + j) % len(meal_objs)], meal_objs[(idx + j + 1) % len(meal_objs)]]
                for m in attach:
                    if not trip.meals.filter(id=m.id).exists():
                        trip.meals.add(m)
                        created["links"] += 1
                # seats
                # generate S01..SNN based on bus.sleeper_berths
                existing = {sn: dk for sn, dk in Seat.objects.filter(trip=trip).values_list("seat_number", "deck")}
                for s in range(1, bus.sleeper_berths + 1):
                    seat_no = f"S{s:02d}"
                    deck = "lower" if s <= bus.sleeper_berths // 2 else "upper"
                    if seat_no in existing:
                        # update deck if missing or different
                        if existing[seat_no] != deck:
                            Seat.objects.filter(trip=trip, seat_number=seat_no).update(deck=deck)
                        continue
                    Seat.objects.create(trip=trip, seat_number=seat_no, is_booked=False, deck=deck)
                    created["seats"] += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: routes={created['routes']}, buses={created['buses']}, "
                f"trips={created['trips']}, seats={created['seats']}, meals={created['meals']}, links={created['links']}"
            )
        )
