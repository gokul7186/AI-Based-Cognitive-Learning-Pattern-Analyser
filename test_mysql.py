import pymysql

# MySQL connection parameters (from .env)
host = 'localhost'
user = 'root'
password = '1234'
database = 'cognitive_learning_db'

print("Testing MySQL Connection...")
print(f"Host: {host}")
print(f"User: {user}")
print(f"Database: {database}")
print("-" * 50)

try:
    # Connect to MySQL database
    connection = pymysql.connect(
        host=host,
        user=user,
        password=password,
        database=database
    )
    
    cursor = connection.cursor()
    
    # Check tables
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    
    print(f"\n✅ Connected to MySQL successfully!")
    print(f"\nDatabase: {database}")
    print(f"Total Tables: {len(tables)}")
    print("\nTables:")
    for table in tables:
        print(f"  - {table[0]}")
    
    cursor.close()
    connection.close()
    
except pymysql.Error as e:
    print(f"\n❌ Error: {e}")
