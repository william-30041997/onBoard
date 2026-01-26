from quart import Blueprint, request, jsonify
from sqlalchemy.orm import Session
from sqlalchemy import select
from uuid import UUID
from datetime import datetime, timezone
from models import Task as TaskModel, List as ListModel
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
    list_item = session.query(ListModel).filter(
        ListModel.id == list_id,
        ListModel.user_id == user_id
    ).first()
    
    if not list_item:
        raise ResourceNotFound('List', str(list_id))
    
    return list_item


@bp.route('', methods=['POST'])
@require_auth
async def create_task(list_id: str):
    """Create a new task in a list"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            
            # Validate list ownership
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            data = await request.get_json()
            task_data = TaskCreate(**data)
            
            new_task = TaskModel(
                list_id=list_uuid,
                desc=task_data.desc,
                expire_at=task_data.expire_at,
            )
            
            session.add(new_task)
            session.commit()
            
            _update_list_status(session, list_uuid)
            
            session.refresh(new_task)
            
            return jsonify(TaskResponse.model_validate(new_task).model_dump()), 201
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
            
            # Validate list ownership
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            tasks = session.query(TaskModel).filter(TaskModel.list_id == list_uuid).all()
            
            response = [TaskResponse.model_validate(task).model_dump() for task in tasks]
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
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            task_uuid = UUID(task_id)
            
            # Validate list ownership
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            task = session.query(TaskModel).filter(
                (TaskModel.id == task_uuid) & (TaskModel.list_id == list_uuid)
            ).first()
            
            if not task:
                raise ResourceNotFound('Task', str(task_uuid))
            
            return jsonify(TaskResponse.model_validate(task).model_dump()), 200
        finally:
            session.close()
    except ValueError:
        raise InvalidUUID(f"{list_id} or {task_id}")
    except ResourceNotFound:
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<task_id>', methods=['PUT'])
@require_auth
async def update_task(list_id: str, task_id: str):
    """Update a task"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            task_uuid = UUID(task_id)
            
            # Validate list ownership
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            task = session.query(TaskModel).filter(
                (TaskModel.id == task_uuid) & (TaskModel.list_id == list_uuid)
            ).first()
            
            if not task:
                raise ResourceNotFound('Task', str(task_uuid))
            
            data = await request.get_json()
            update_data = TaskUpdate(**data)
            
            if update_data.desc is not None:
                task.desc = update_data.desc
            
            if update_data.done is not None:
                task.done = update_data.done
                if update_data.done:
                    task.completed_at = datetime.now(timezone.utc)
                else:
                    task.completed_at = None
            
            if update_data.expire_at is not None:
                if not task.done:
                    task.expire_at = update_data.expire_at
                else:
                    raise APIException('Cannot update expiration date of completed task', status_code=400)
            
            task.updated_at = datetime.now(timezone.utc)
            
            if update_data.done is not None:
                _update_list_status(session, list_uuid)
            
            session.commit()
            session.refresh(task)
            
            return jsonify(TaskResponse.model_validate(task).model_dump()), 200
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except (ResourceNotFound, APIException):
        raise
    except ValueError:
        raise InvalidUUID(f"{list_id} or {task_id}")
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/<task_id>', methods=['DELETE'])
@require_auth
async def delete_task(list_id: str, task_id: str):
    """Deletar a task"""
    try:
        session = SessionLocal()
        try:
            list_uuid = UUID(list_id)
            task_uuid = UUID(task_id)
            
            # Validate list ownership
            _validate_list_ownership(session, list_uuid, request.current_user.id)
            
            task = session.query(TaskModel).filter(
                (TaskModel.id == task_uuid) & (TaskModel.list_id == list_uuid)
            ).first()
            
            if not task:
                raise ResourceNotFound('Task', str(task_uuid))
            
            task_desc = task.desc
            session.delete(task)
            session.commit()
            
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
    except (ResourceNotFound, ValidationException):
        raise
    except ValueError:
        raise InvalidUUID(f"{list_id} or {task_id}")
    except Exception as e:
        raise APIException(str(e), status_code=500)


def _update_list_status(session: Session, list_id: UUID):
    """
    Função auxiliar para atualizar o status da lista com base nas tasks associadas.
    
    regra de negocio:
    - se todas as tasks estiverem como done=True, a lista deve ser marcada como done
    - se houver qualquer task com done=False, a lista deve ser marcada como done=False
    """
    list_item = session.query(ListModel).filter(ListModel.id == list_id).first()
    if list_item:
        tasks = session.query(TaskModel).filter(TaskModel.list_id == list_id).all()
        
        if tasks and all(task.done for task in tasks):
            list_item.done = True
        else:
            list_item.done = False
        
        list_item.updated_at = datetime.now(timezone.utc)
