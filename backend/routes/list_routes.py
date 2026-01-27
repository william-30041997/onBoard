from quart import Blueprint, request, jsonify
from sqlalchemy.orm import Session
from sqlalchemy import text
from uuid import UUID, uuid4
from datetime import datetime, timezone
import json
from schemas import ListCreate, ListUpdate, ListResponse, ListResponseWithTasks, TaskResponse
from config import SessionLocal
from app.exceptions import (
    ValidationException, ResourceNotFound, InvalidUUID, APIException, Unauthorized
)
from app.middleware import require_auth
from pydantic import ValidationError

bp = Blueprint('lists', __name__, url_prefix='/lists')


@bp.route('', methods=['POST'])
@require_auth
async def create_list():
    """ Cria uma nova lista de tarefas """
    try:
        data = await request.get_json()
        list_data = ListCreate(**data)
        
        session = SessionLocal()
        try:
            categories = [cat.model_dump(exclude_none=True) for cat in list_data.categories]
            
            list_id = uuid4()
            now = datetime.now(timezone.utc)
            new_list_row = session.execute(
                text(
                    "INSERT INTO lists (id, user_id, name, done, categories, created_at, updated_at) "
                    "VALUES (:id, :user_id, :name, :done, CAST(:categories AS jsonb), :created_at, :updated_at) "
                    "RETURNING id, user_id, name, done, categories, created_at, updated_at"
                ),
                {
                    "id": list_id,
                    "user_id": request.current_user.id,
                    "name": list_data.name,
                    "done": False,
                    "categories": json.dumps(categories),
                    "created_at": now,
                    "updated_at": now,
                },
            ).mappings().first()
            
            session.commit()
            
            return jsonify(ListResponse.model_validate(new_list_row).model_dump()), 201
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('', methods=['GET'])
@require_auth
async def get_lists():
    """Buscar todas as listas do usuário autenticado"""
    try:
        session = SessionLocal()
        try:
            lists_rows = session.execute(
                text(
                    "SELECT id, user_id, name, done, categories, created_at, updated_at "
                    "FROM lists WHERE user_id = :user_id"
                ),
                {"user_id": request.current_user.id},
            ).mappings().all()
            
            response = []
            for list_row in lists_rows:
                tasks_rows = session.execute(
                    text(
                        'SELECT id, list_id, "desc", done, completed_at, expire_at, '
                        "created_at, updated_at "
                        "FROM tasks WHERE list_id = :list_id"
                    ),
                    {"list_id": list_row["id"]},
                ).mappings().all()
                
                tasks = [TaskResponse.model_validate(task_row) for task_row in tasks_rows]
                list_response = ListResponseWithTasks.model_validate(list_row)
                list_response.tasks = tasks
                response.append(list_response.model_dump())
            
            return jsonify(response), 200
        finally:
            session.close()
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<list_id>', methods=['GET'])
@require_auth
async def get_list(list_id: str):
    """Buscar uma lista especifica"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            list_row = session.execute(
                text(
                    "SELECT id, user_id, name, done, categories, created_at, updated_at "
                    "FROM lists WHERE id = :id AND user_id = :user_id LIMIT 1"
                ),
                {"id": list_uuid, "user_id": request.current_user.id},
            ).mappings().first()
            
            if not list_row:
                raise ResourceNotFound('List', list_uuid)
            
            tasks_rows = session.execute(
                text(
                    'SELECT id, list_id, "desc", done, completed_at, expire_at, '
                    "created_at, updated_at "
                    "FROM tasks WHERE list_id = :list_id"
                ),
                {"list_id": list_uuid},
            ).mappings().all()
            
            tasks = [TaskResponse.model_validate(task_row) for task_row in tasks_rows]
            list_response = ListResponseWithTasks.model_validate(list_row)
            list_response.tasks = tasks
            
            return jsonify(list_response.model_dump()), 200
        finally:
            session.close()
    except ValueError:
        raise InvalidUUID(list_id)
    except ResourceNotFound:
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<list_id>', methods=['PUT'])
@require_auth
async def update_list(list_id: str):
    """Modificar lista"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            list_row = session.execute(
                text(
                    "SELECT id, user_id, name, done, categories, created_at, updated_at "
                    "FROM lists WHERE id = :id AND user_id = :user_id LIMIT 1"
                ),
                {"id": list_uuid, "user_id": request.current_user.id},
            ).mappings().first()
            
            if not list_row:
                raise ResourceNotFound('List', str(list_uuid))
            
            data = await request.get_json()
            update_data = ListUpdate(**data)
            
            new_name = list_row["name"]
            new_categories = list_row["categories"]
            new_done = list_row["done"]
            
            if update_data.name is not None:
                new_name = update_data.name
            
            if update_data.categories is not None:
                new_categories = [cat.model_dump(exclude_none=True) for cat in update_data.categories]
            
            # Regra de negocio: So atualiza o status 'done' se houver tarefas associadas
            if update_data.done is not None:
                tasks_count = session.execute(
                    text("SELECT COUNT(1) AS cnt FROM tasks WHERE list_id = :list_id"),
                    {"list_id": list_uuid},
                ).scalar_one()
                has_tasks = tasks_count > 0
                if has_tasks:
                    new_done = update_data.done
            
            now = datetime.now(timezone.utc)
            
            updated_list_row = session.execute(
                text(
                    "UPDATE lists "
                    "SET name = :name, categories = CAST(:categories AS jsonb), done = :done, updated_at = :updated_at "
                    "WHERE id = :id AND user_id = :user_id "
                    "RETURNING id, user_id, name, done, categories, created_at, updated_at"
                ),
                {
                    "id": list_uuid,
                    "user_id": request.current_user.id,
                    "name": new_name,
                    "categories": json.dumps(new_categories),
                    "done": new_done,
                    "updated_at": now,
                },
            ).mappings().first()
            
            session.commit()
            
            return jsonify(ListResponse.model_validate(updated_list_row).model_dump()), 200
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except ResourceNotFound:
        raise
    except ValueError:
        raise InvalidUUID(list_id)
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<list_id>', methods=['DELETE'])
@require_auth
async def delete_list(list_id: str):
    """Deletar lista"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            list_row = session.execute(
                text(
                    "SELECT id, user_id, name FROM lists "
                    "WHERE id = :id AND user_id = :user_id LIMIT 1"
                ),
                {"id": list_uuid, "user_id": request.current_user.id},
            ).mappings().first()
            
            if not list_row:
                raise ResourceNotFound('List', str(list_uuid))
            
            session.execute(
                text("DELETE FROM lists WHERE id = :id AND user_id = :user_id"),
                {"id": list_uuid, "user_id": request.current_user.id},
            )
            session.commit()
            
            return jsonify({
                'message': 'List deleted successfully',
                'data': {
                    'id': str(list_uuid),
                    'name': list_row["name"]
                }
            }), 200
        finally:
            session.close()
    except ResourceNotFound:
        raise
    except ValueError:
        raise InvalidUUID(list_id)
    except Exception as e:
        raise APIException(str(e), status_code=500)
