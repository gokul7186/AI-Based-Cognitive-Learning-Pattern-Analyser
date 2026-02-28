@echo off
echo ========================================
echo  CogniLearn AI - MySQL Setup Script
echo ========================================
echo.

echo [1/5] Installing dependencies...
pip install -q Django==4.2.0 djangorestframework django-cors-headers python-dotenv mysqlclient
if errorlevel 1 (
    echo mysqlclient failed. Trying pymysql...
    pip install -q pymysql
)
echo ✓ Dependencies installed
echo.

echo [2/5] Please ensure:
echo    - MySQL is installed and running
echo    - Database 'cognitive_learning_db' is created
echo    - Password is set in .env file
echo.
pause

echo [3/5] Creating database migrations...
python manage.py makemigrations behavioral_analysis
python manage.py makemigrations performance_tracking
python manage.py makemigrations analytics_reports
echo ✓ Migrations created
echo.

echo [4/5] Applying migrations to MySQL...
python manage.py migrate
echo ✓ Database setup complete
echo.

echo [5/5] Creating admin user...
echo From a command prompt run:
echo    python manage.py createsuperuser
echo.

echo ========================================
echo  ✅ Setup Complete!
echo ========================================
echo.
echo To start the server, run:
echo    python manage.py runserver
echo.
echo Then open: http://127.0.0.1:8000/
echo.
echo 📖 For MySQL setup help, see MYSQL_SETUP.md
echo.
pause
