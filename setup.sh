#!/bin/bash

echo "========================================"
echo " CogniLearn AI - Quick Setup Script"
echo "========================================"
echo ""

echo "[1/4] Installing dependencies..."
pip install -q Django==4.2.0 djangorestframework django-cors-headers python-dotenv
echo "✓ Dependencies installed"
echo ""

echo "[2/4] Creating database migrations..."
python manage.py makemigrations behavioral_analysis
python manage.py makemigrations performance_tracking
python manage.py makemigrations analytics_reports
echo "✓ Migrations created"
echo ""

echo "[3/4] Applying migrations..."
python manage.py migrate
echo "✓ Database setup complete"
echo ""

echo "[4/4] Creating admin user..."
python manage.py createsuperuser
echo ""

echo "========================================"
echo " ✅ Setup Complete!"
echo "========================================"
echo ""
echo "To start the server, run:"
echo "   python manage.py runserver"
echo ""
echo "Then open: http://127.0.0.1:8000/"
echo ""
