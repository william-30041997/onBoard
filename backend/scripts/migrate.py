
import sys
import os
import subprocess
from pathlib import Path
from dotenv import load_dotenv


load_dotenv()

def run_migrations():
    
    project_root = Path(__file__).parent.parent
    
    liquibase_path = Path.home() / "tools" / "liquibase"
    
    if not liquibase_path.exists():
        print(f"❌ Liquibase not found at {liquibase_path}")
        print("Please install Liquibase first or update the path")
        return 1

    db_url = os.getenv('DATABASE_URL')
    db_usr_name = os.getenv('DATABASE_USER')
    db_usr_pswd = os.getenv('DATABASE_PASSWORD')
    
    cmd = [
        str(liquibase_path),
        "--changeLogFile=migrations/changelog.xml",
        f"--url=jdbc:{db_url}",
        f"--username={db_usr_name}",
        f"--password={db_usr_pswd}",
        "--driver=org.postgresql.Driver",
        "update"
    ]
    
    print(f"Rodando migrations de {project_root}")
    
    try:
        result = subprocess.run(
            cmd,
            cwd=project_root,
            check=True,
            capture_output=False
        )
        print("\n Migrations concluídas")
        return result.returncode
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Migration falharam com o codigo {e.returncode}")
        return e.returncode
    except FileNotFoundError:
        print(f"❌ Não encontrado")
        return 1

if __name__ == "__main__":
    sys.exit(run_migrations())
