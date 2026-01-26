
import os
import sys
from dotenv import load_dotenv
from pathlib import Path

load_dotenv()

def reset_migrations():
    
    import psycopg2
    from psycopg2 import sql

    db_host = os.getenv('DATABASE_HOST')
    db_port = os.getenv('DATABASE_PORT')
    db_name = os.getenv('DATABASE_NAME')
    db_usr_name = os.getenv('DATABASE_USER')
    db_usr_pswd = os.getenv('DATABASE_PASSWORD')
    
    conn_params = {
        "host": db_host,
        "port": db_port,
        "database": db_name,
        "user": db_usr_name,
        "password": db_usr_pswd
    }
    
    try:
        conn = psycopg2.connect(**conn_params)
        cursor = conn.cursor()
        
        print("🔄 Resetting migration history...")
        
        cursor.execute("DROP TABLE IF EXISTS databasechangelog CASCADE")
        cursor.execute("DROP TABLE IF EXISTS databasechangeloglock CASCADE")
        
        cursor.execute("DROP TABLE IF EXISTS tasks CASCADE")
        cursor.execute("DROP TABLE IF EXISTS lists CASCADE")
        cursor.execute("DROP TABLE IF EXISTS users CASCADE")
        cursor.execute("DROP TABLE IF EXISTS sessions CASCADE")
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("✅ Database reset successfully!")
        return 0
        
    except psycopg2.Error as e:
        print(f"❌ Database erro: {e}")
        return 1
    except ImportError:
        print("❌ psycopg2 não instalado")
        return 1

if __name__ == "__main__":
    sys.exit(reset_migrations())
