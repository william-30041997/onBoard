#!/usr/bin/env python
"""Database migration script using Liquibase"""

import os
import sys
import subprocess
from pathlib import Path

def run_migrations():
    """Execute Liquibase migrations"""
    
    # Get project root
    project_root = Path(__file__).parent.parent
    
    # Liquibase command
    liquibase_path = Path.home() / "tools" / "liquibase"
    
    if not liquibase_path.exists():
        print(f"❌ Liquibase not found at {liquibase_path}")
        print("Please install Liquibase first or update the path")
        return 1
    
    # Build command
    cmd = [
        str(liquibase_path),
        "--changeLogFile=migrations/changelog.xml",
        "--url=jdbc:postgresql://localhost:5432/todo",
        "--username=todo_user",
        "--password=todo_password",
        "--driver=org.postgresql.Driver",
        "update"
    ]
    
    print(f"🚀 Running migrations from {project_root}")
    print(f"📝 Command: {' '.join(cmd)}\n")
    
    # Execute
    try:
        result = subprocess.run(
            cmd,
            cwd=project_root,
            check=True,
            capture_output=False
        )
        print("\n✅ Migrations completed successfully!")
        return result.returncode
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Migration failed with exit code {e.returncode}")
        return e.returncode
    except FileNotFoundError:
        print(f"❌ Liquibase command not found")
        return 1

if __name__ == "__main__":
    sys.exit(run_migrations())
