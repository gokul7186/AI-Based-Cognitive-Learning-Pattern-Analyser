import pymysql

# MySQL connection parameters
host = 'localhost'
user = 'root'
password = '1234'
database = 'cognitive_learning_db'

try:
    # Connect to MySQL server
    connection = pymysql.connect(
        host=host,
        user=user,
        password=password
    )
    
    cursor = connection.cursor()
    
    # Create database if it doesn't exist
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS {database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    print(f"✅ Database '{database}' created successfully!")
    
    cursor.close()
    connection.close()
    
except pymysql.Error as e:
    print(f"❌ Error connecting to MySQL: {e}")
    print("\nPlease make sure:")
    print("1. MySQL server is running")
    print("2. Username 'root' exists")
    print("3. Password '1234' is correct")
