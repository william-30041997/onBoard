from quart import Blueprint, request, jsonify
from sqlalchemy.orm import Session
from sqlalchemy import select
from uuid import UUID
from datetime import datetime, timezone
from models import List as ListModel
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
            
            new_list = ListModel(
                user_id=request.current_user.id,
                name=list_data.name,
                categories=categories,
            )
            session.add(new_list)
            session.commit()
            session.refresh(new_list)
            
            return jsonify(ListResponse.model_validate(new_list).model_dump()), 201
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
            lists = session.query(ListModel).filter(
                ListModel.user_id == request.current_user.id
            ).all()
            
            response = []
            for list_item in lists:
                tasks = [TaskResponse.model_validate(task) for task in list_item.tasks]
                list_response = ListResponseWithTasks.model_validate(list_item)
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
            list_item = session.query(ListModel).filter(
                ListModel.id == list_uuid,
                ListModel.user_id == request.current_user.id
            ).first()
            
            if not list_item:
                raise ResourceNotFound('List', list_uuid)
            
            tasks = [TaskResponse.model_validate(task) for task in list_item.tasks]
            list_response = ListResponseWithTasks.model_validate(list_item)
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
            list_item = session.query(ListModel).filter(
                ListModel.id == list_uuid,
                ListModel.user_id == request.current_user.id
            ).first()
            
            if not list_item:
                raise ResourceNotFound('List', str(list_uuid))
            
            data = await request.get_json()
            update_data = ListUpdate(**data)
            
            if update_data.name is not None:
                list_item.name = update_data.name
            
            if update_data.categories is not None:
                list_item.categories = [cat.model_dump(exclude_none=True) for cat in update_data.categories]
            
            # Regra de negocio: So atualiza o status 'done' se houver tarefas associadas
            if update_data.done is not None:
                has_tasks = len(list_item.tasks) > 0
                if has_tasks:
                    list_item.done = update_data.done
            
            list_item.updated_at = datetime.now(timezone.utc)
            
            session.commit()
            session.refresh(list_item)
            
            return jsonify(ListResponse.model_validate(list_item).model_dump()), 200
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
            list_item = session.query(ListModel).filter(
                ListModel.id == list_uuid,
                ListModel.user_id == request.current_user.id
            ).first()
            
            if not list_item:
                raise ResourceNotFound('List', str(list_uuid))
            
            list_name = list_item.name
            session.delete(list_item)
            session.commit()
            
            return jsonify({
                'message': 'List deleted successfully',
                'data': {
                    'id': str(list_uuid),
                    'name': list_name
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
