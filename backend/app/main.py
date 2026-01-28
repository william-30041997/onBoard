from quart import Quart, jsonify
from quart_cors import cors
from pydantic import ValidationError
from dotenv import load_dotenv
from config import init_db, close_db
from routes import list_routes, task_routes, auth_routes
from app.exceptions import APIException, ValidationException, Unauthorized

load_dotenv()


def create_app():
    app = Quart(__name__)
    
    app = cors(
        app,
        allow_origin=["http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )
    
    @app.before_serving
    async def startup():
        await init_db()
    
    @app.after_serving
    async def shutdown():
        await close_db()
    
    app.register_blueprint(auth_routes.bp)
    app.register_blueprint(list_routes.bp)
    app.register_blueprint(task_routes.bp)
    
    @app.route('/health', methods=['GET'])
    async def health():
        return jsonify({'status': 'healthy'}), 200
    
    @app.errorhandler(APIException)
    async def handle_api_exception(error):
        return jsonify(error.to_dict()), error.status_code
    
    @app.errorhandler(Unauthorized)
    async def handle_unauthorized(error):
        return jsonify(error.to_dict()), error.status_code
    
    @app.errorhandler(ValidationError)
    async def handle_validation_error(error):
        exc = ValidationException(error)
        return jsonify(exc.to_dict()), exc.status_code
    
    @app.errorhandler(404)
    async def not_found(error):
        return jsonify({'error': 'Not found'}), 404
    
    @app.errorhandler(405)
    async def method_not_allowed(error):
        return jsonify({'error': 'Method not allowed'}), 405
    
    @app.errorhandler(500)
    async def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    return app


if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=8000, debug=True)
