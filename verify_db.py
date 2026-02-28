import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.db import connections
from django.db.utils import OperationalError

print("=" * 60)
print("DJANGO DATABASE CONNECTION VERIFICATION")
print("=" * 60)

db_conn = connections['default']

try:
    # Try to connect
    cursor = db_conn.cursor()
    
    # Get database info
    print(f"\n✅ Successfully connected to MySQL!")
    print(f"\nDatabase Configuration:")
    print(f"  Engine: {db_conn.settings_dict['ENGINE']}")
    print(f"  Name: {db_conn.settings_dict['NAME']}")
    print(f"  User: {db_conn.settings_dict['USER']}")
    print(f"  Host: {db_conn.settings_dict['HOST']}")
    print(f"  Port: {db_conn.settings_dict['PORT']}")
    
    # List all tables
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    
    print(f"\n📊 Total Tables: {len(tables)}")
    print("\nTables in database:")
    for table in tables:
        cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
        count = cursor.fetchone()[0]
        print(f"  ✓ {table[0]:<45} ({count} records)")
    
    cursor.close()
    
except OperationalError as e:
    print(f"\n❌ Error connecting to database: {e}")

print("\n" + "=" * 60)
