# 🚌 Sleeper Bus Booking System

A modern, responsive web application for booking sleeper bus tickets with meal selection and comprehensive passenger management.

## ✨ Features

### 🎯 4-Step Booking Process
1. **Route Selection** - Choose origin, destination, and trip
2. **Seat Selection** - Multiple seat booking with visual seat map
3. **Meal Selection** - Categorized meal options with filtering
4. **Passenger Details** - Complete passenger information form
5. **Booking Confirmation** - Detailed confirmation with all booking details

### 🍽️ Extensive Meal Menu
- **60+ Meal Options** across multiple categories:
  - Beverages (Tea, Coffee, Juices, etc.)
  - Snacks & Poha Varieties (5+ Poha types)
  - Dosa Corner (9+ Dosa varieties)
  - Pizza Corner (8+ Pizza types)
  - Main Course (Biryanis, Thalis, Curries)
  - Desserts (Traditional & Modern)

### 🪑 Advanced Seat Management
- Visual seat map with upper/lower deck display
- Multiple seat selection capability
- Real-time seat availability
- Seat pricing calculation

### 👤 Comprehensive Passenger Management
- Name, Phone, Age, and Gender fields
- Form validation and error handling
- Booking confirmation with all details

### 🎨 Modern UI/UX
- Responsive design for all devices
- Smooth animations and transitions
- Intuitive step-by-step navigation
- Category-based meal filtering
- Real-time price calculations

## 🛠️ Technology Stack

- **Backend**: Django 6.0.1
- **API**: Django REST Framework 3.16.1
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Database**: SQLite (development) / PostgreSQL (production ready)
- **Styling**: Modern CSS with CSS Grid and Flexbox

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd sleeper-bus-booking
   ```

2. **Create virtual environment**
   ```bash
   python -m venv .venv
   
   # Windows
   .venv\Scripts\activate
   
   # macOS/Linux
   source .venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations**
   ```bash
   python manage.py migrate
   ```

5. **Seed demo data**
   ```bash
   python manage.py seed_demo
   ```

6. **Start development server**
   ```bash
   python manage.py runserver
   ```

7. **Open in browser**
   ```
   http://127.0.0.1:8000/
   ```

## 📊 Database Schema

### Core Models
- **Route**: Origin and destination cities
- **Bus**: Bus information with sleeper berth capacity
- **Trip**: Scheduled trips with route, bus, and departure time
- **Seat**: Individual seats with deck information (upper/lower)
- **Meal**: Meal options with pricing and images
- **Booking**: Customer bookings with passenger details

### Key Features
- Many-to-many relationship between trips and meals
- Automatic seat booking status management
- Gender field with Male/Female/Other options
- Age validation and phone number handling

## 🎯 API Endpoints

```
GET  /api/routes/                    # List all routes
GET  /api/routes/{id}/trips/         # Get trips for a route
GET  /api/trips/{id}/seats/          # Get seats for a trip
POST /api/book/                      # Create new booking
GET  /api/bookings/                  # List all bookings
```

## 🎨 UI Components

### Step Indicators
- Visual progress tracking
- Active step highlighting
- Responsive design

### Seat Map
- Upper and lower deck visualization
- Color-coded seat status (Available/Booked/Selected)
- Click-to-select functionality

### Meal Categories
- Filterable meal tabs
- Image placeholders with fallbacks
- Price display and selection

### Confirmation Page
- Comprehensive booking summary
- Passenger information display
- Trip and payment details
- Action buttons for new booking

## 🔧 Management Commands

```bash
# Seed demo data (routes, buses, trips, seats, meals)
python manage.py seed_demo

# Set deck information for existing seats
python manage.py set_decks
```

## 📱 Responsive Design

- **Desktop**: Full-featured layout with side-by-side components
- **Tablet**: Adapted grid layouts and touch-friendly interfaces
- **Mobile**: Single-column layout with optimized navigation

## 🚀 Production Deployment

### Environment Variables
Create a `.env` file with:
```env
DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=your-database-url
ALLOWED_HOSTS=your-domain.com
```

### Recommended Production Packages
Uncomment in `requirements.txt`:
- `gunicorn` - WSGI server
- `psycopg2-binary` - PostgreSQL adapter
- `whitenoise` - Static file serving
- `django-cors-headers` - CORS handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Modern CSS design patterns
- Django REST Framework documentation
- Responsive web design principles
- User experience best practices

## 📞 Support

For support, email your-email@example.com or create an issue in the repository.

---

**Built with ❤️ using Django and modern web technologies**