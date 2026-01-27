from quart import Blueprint, request, jsonify
from sqlalchemy.orm import Session
from sqlalchemy import text
from uuid import UUID, uuid4
from datetime import datetime, timezone
from schemas import TaskCreate, TaskUpdate, TaskResponse
from config import SessionLocal
from app.exceptions import (
    ValidationException, ResourceNotFound, InvalidUUID, APIException, Unauthorized
)
from app.middleware import require_auth
from pydantic import ValidationError

bp = Blueprint('tasks', __name__, url_prefix='/lists/<list_id>/tasks')


def _validate_list_ownership(session: Session, list_id: UUID, user_id: UUID):
    """Helper function to validate that a list belongs to the current user"""
    list_row = session.execute(
        text(
            "SELECT id, user_id, name, done, categories, created_at, updated_at "
            "FROM lists WHERE id = :id AND user_id = :user_id LIMIT 1"
        ),
        {"id": list_id, "user_id": user_id},
    ).mappings().first()
    
    if not list_row:
        raise ResourceNotFound('List', str(list_id))
    
    return list_row


@bp.route('', methods=['POST'])
@require_auth
async def create_task(list_id: str):
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            data = await request.get_json()
            task_data = TaskCreate(**data)
            
            now = datetime.now(timezone.utc)
            new_task_row = session.execute(
                text(
                    'INSERT INTO tasks (id, list_id, "desc", done, completed_at, expire_at, created_at, updated_at) '
                    "VALUES (:id, :list_id, :desc, :done, :completed_at, :expire_at, :created_at, :updated_at) "
                    'RETURNING id, list_id, "desc", done, completed_at, expire_at, created_at, updated_at'
                ),
                {
                    "id": uuid4(),
                    "list_id": list_uuid,
                    "desc": task_data.desc,
                    "done": False,
                    "completed_at": None,
                    "expire_at": task_data.expire_at,
                    "created_at": now,
                    "updated_at": now,
                },
            ).mappings().first()
            
            _update_list_status(session, list_uuid)
            session.commit()
            
            return jsonify(TaskResponse.model_validate(new_task_row).model_dump()), 201
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except ResourceNotFound:
        raise
    except ValueError as e:
        raise InvalidUUID(list_id)
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('', methods=['GET'])
@require_auth
async def get_tasks(list_id: str):
    """Get all tasks in a list"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            tasks_rows = session.execute(
                text(
                    'SELECT id, list_id, "desc", done, completed_at, expire_at, '
                    "created_at, updated_at "
                    "FROM tasks WHERE list_id = :list_id"
                ),
                {"list_id": list_uuid},
            ).mappings().all()
            
            response = [TaskResponse.model_validate(task_row).model_dump() for task_row in tasks_rows]
            return jsonify(response), 200
        finally:
            session.close()
    except ValueError:
        raise InvalidUUID(list_id)
    except ResourceNotFound:
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<task_id>', methods=['GET'])
@require_auth
async def get_task(list_id: str, task_id: str):
    """Get a specific task"""
    try:
        try:
            list_uuid = UUID(list_id)
        except ValueError:
            raise InvalidUUID(list_id)
        
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            raise InvalidUUID(task_id)
        
        session = SessionLocal()
        try:
            
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            task_row = session.execute(
                text(
                    'SELECT id, list_id, "desc", done, completed_at, expire_at, '
                    "created_at, updated_at "
                    "FROM tasks WHERE id = :id AND list_id = :list_id LIMIT 1"
                ),
                {"id": task_uuid, "list_id": list_uuid},
            ).mappings().first()
            
            if not task_row:
                raise ResourceNotFound('Task', str(task_uuid))
            
            return jsonify(TaskResponse.model_validate(task_row).model_dump()), 200
        finally:
            session.close()
    except (ResourceNotFound, InvalidUUID):
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<task_id>', methods=['PUT'])
@require_auth
async def update_task(list_id: str, task_id: str):
    """Update a task"""
    try:
        try:
            list_uuid = UUID(list_id)
        except ValueError:
            raise InvalidUUID(list_id)
        
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            raise InvalidUUID(task_id)
        
        session = SessionLocal()
        try:
            
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            existing_task_row = session.execute(
                text(
                    'SELECT id, list_id, "desc", done, completed_at, expire_at, '
                    "created_at, updated_at "
                    "FROM tasks WHERE id = :id AND list_id = :list_id LIMIT 1"
                ),
                {"id": task_uuid, "list_id": list_uuid},
            ).mappings().first()
            
            if not existing_task_row:
                raise ResourceNotFound('Task', str(task_uuid))
            
            data = await request.get_json()
            update_data = TaskUpdate(**data)
            
            new_desc = existing_task_row["desc"]
            new_done = existing_task_row["done"]
            new_completed_at = existing_task_row["completed_at"]
            new_expire_at = existing_task_row["expire_at"]
            
            if update_data.desc is not None:
                new_desc = update_data.desc
            
            if update_data.done is not None:
                new_done = update_data.done
                if update_data.done:
                    new_completed_at = datetime.now(timezone.utc)
                else:
                    new_completed_at = None
            
            if update_data.expire_at is not None:
                if not new_done:
                    new_expire_at = update_data.expire_at
                else:
                    raise APIException('Cannot update expiration date of completed task', status_code=400)
            
            now = datetime.now(timezone.utc)
            
            updated_task_row = session.execute(
                text(
                    'UPDATE tasks SET "desc" = :desc, done = :done, completed_at = :completed_at, '
                    "expire_at = :expire_at, updated_at = :updated_at "
                    "WHERE id = :id AND list_id = :list_id "
                    'RETURNING id, list_id, "desc", done, completed_at, expire_at, created_at, updated_at'
                ),
                {
                    "id": task_uuid,
                    "list_id": list_uuid,
                    "desc": new_desc,
                    "done": new_done,
                    "completed_at": new_completed_at,
                    "expire_at": new_expire_at,
                    "updated_at": now,
                },
            ).mappings().first()
            
            if update_data.done is not None:
                _update_list_status(session, list_uuid)
            
            session.commit()
            
            return jsonify(TaskResponse.model_validate(updated_task_row).model_dump()), 200
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except (ResourceNotFound, APIException, InvalidUUID):
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<task_id>', methods=['DELETE'])
@require_auth
async def delete_task(list_id: str, task_id: str):
    """Deletar a task"""
    try:
        try:
            list_uuid = UUID(list_id)
        except ValueError:
            raise InvalidUUID(list_id)
        
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            raise InvalidUUID(task_id)
        
        session = SessionLocal()
        try:
            
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            task_row = session.execute(
                text(
                    'SELECT id, list_id, "desc" FROM tasks '
                    "WHERE id = :id AND list_id = :list_id LIMIT 1"
                ),
                {"id": task_uuid, "list_id": list_uuid},
            ).mappings().first()
            
            if not task_row:
                raise ResourceNotFound('Task', str(task_uuid))
            
            task_desc = task_row["desc"]
            session.execute(
                text("DELETE FROM tasks WHERE id = :id AND list_id = :list_id"),
                {"id": task_uuid, "list_id": list_uuid},
            )
            
            _update_list_status(session, list_uuid)
            session.commit()
            
            return jsonify({
                'message': 'Task deleted successfully',
                'data': {
                    'id': str(task_uuid),
                    'desc': task_desc,
                    'list_id': str(list_uuid)
                }
            }), 200
        finally:
            session.close()
    except (ResourceNotFound, ValidationException, InvalidUUID):
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


def _update_list_status(session: Session, list_id: UUID):
    """
    Função auxiliar para atualizar o status da lista com base nas tasks associadas.
    
    regra de negocio:
    - se todas as tasks estiverem como done=True, a lista deve ser marcada como done
    - se houver qualquer task com done=False, a lista deve ser marcada como done=False
    """
    list_row = session.execute(
        text(
            "SELECT id, done, updated_at FROM lists "
            "WHERE id = :id LIMIT 1"
        ),
        {"id": list_id},
    ).mappings().first()

    if list_row:
        tasks_rows = session.execute(
            text(
                "SELECT done FROM tasks WHERE list_id = :list_id"
            ),
            {"list_id": list_id},
        ).mappings().all()

        if tasks_rows and all(task_row["done"] for task_row in tasks_rows):
            new_done = True
        else:
            new_done = False

        session.execute(
            text(
                "UPDATE lists SET done = :done, updated_at = :updated_at "
                "WHERE id = :id"
            ),
            {
                "id": list_id,
                "done": new_done,
                "updated_at": datetime.now(timezone.utc),
            },
        )
