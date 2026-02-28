@echo off
echo ====================================
echo CogniLearn AI - Quick Start Script
echo ML-Enhanced Learning Platform
echo ====================================
echo.

echo [1/5] Installing Python dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [2/5] Running database migrations...
python manage.py makemigrations
python manage.py migrate
if errorlevel 1 (
    echo ERROR: Failed to run migrations
    echo TIP: If MySQL error, check database credentials or use SQLite
    pause
    exit /b 1
)

echo.
echo [3/5] Creating sample data...
python create_sample_data.py
if errorlevel 1 (
    echo WARNING: Sample data creation failed (optional)
)

echo.
echo [4/5] Collecting static files...
python manage.py collectstatic --noinput
if errorlevel 1 (
    echo WARNING: Static files collection failed (optional in development)
)

echo.
echo [5/5] Starting development server...
echo.
echo ====================================
echo Server starting at http://127.0.0.1:8000
echo.
echo FEATURES:
echo - K-Means ML Clustering for pattern analysis
echo - 15 advanced quiz questions
echo - Dark mode toggle on all pages
echo - Real-time behavioral tracking
echo.
echo Press Ctrl+C to stop the server
echo ====================================
echo.

python manage.py runserver

pause
