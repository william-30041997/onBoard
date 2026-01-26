#!/usr/bin/env python
"""Script to reset database migrations"""

import os
import sys
from pathlib import Path

def reset_migrations():
    """Reset Liquibase migration history"""
    
    import psycopg2
    from psycopg2 import sql
    
    # Database config
    conn_params = {
        "host": "localhost",
        "port": 5432,
        "database": "todo",
        "user": "todo_user",
        "password": "todo_password"
    }
    
    try:
        conn = psycopg2.connect(**conn_params)
        cursor = conn.cursor()
        
        print("🔄 Resetting migration history...")
        
        # Drop Liquibase tables
        cursor.execute("DROP TABLE IF EXISTS databasechangelog CASCADE")
        cursor.execute("DROP TABLE IF EXISTS databasechangeloglock CASCADE")
        
        # Drop application tables
        cursor.execute("DROP TABLE IF EXISTS tasks CASCADE")
        cursor.execute("DROP TABLE IF EXISTS lists CASCADE")
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("✅ Database reset successfully!")
        return 0
        
    except psycopg2.Error as e:
        print(f"❌ Database error: {e}")
        return 1
    except ImportError:
        print("❌ psycopg2 not installed")
        return 1

if __name__ == "__main__":
    sys.exit(reset_migrations())
