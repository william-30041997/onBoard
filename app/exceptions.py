"""Custom exception classes for the TODO API"""

from pydantic import ValidationError


class APIException(Exception):
    """Base exception for all API errors"""
    
    def __init__(self, message: str, status_code: int = 500, details: dict = None):
        self.message = message
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)
    
    def to_dict(self):
        """Convert exception to JSON-serializable dict"""
        response = {'error': self.message}
        if self.details:
            response['details'] = self.details
        return response


class ValidationException(APIException):
    """Raised when request validation fails"""
    
    def __init__(self, error: ValidationError):
        details = []
        for err in error.errors():
            field = '.'.join(str(loc) for loc in err['loc'])
            msg = err['msg']
            details.append(f"{field}: {msg}")
        
        super().__init__(
            message='Validation error',
            status_code=422,
            details={'fields': details}
        )


class ResourceNotFound(APIException):
    """Raised when a resource is not found"""
    
    def __init__(self, resource: str, resource_id: str = None):
        message = f"{resource} not found"
        if resource_id:
            message += f" (id: {resource_id})"
        
        super().__init__(message=message, status_code=404)


class BadRequest(APIException):
    """Raised for bad requests"""
    
    def __init__(self, message: str, details: dict = None):
        super().__init__(message=message, status_code=400, details=details)


class InvalidUUID(BadRequest):
    """Raised when UUID is invalid"""
    
    def __init__(self, uuid_str: str):
        super().__init__(
            message=f"Invalid UUID format: {uuid_str}",
            details={'uuid': uuid_str}
        )


class DuplicateResource(BadRequest):
    """Raised when trying to create duplicate resource"""
    
    def __init__(self, resource: str, field: str = None):
        message = f"Já existe um {resource} com este {field}"
        super().__init__(message=message)


class UnprocessableEntity(APIException):
    """Raised for unprocessable entity errors"""
    
    def __init__(self, message: str, details: dict = None):
        super().__init__(
            message=message,
            status_code=422,
            details=details
        )

 
class InternalServerError(APIException):
    """Raised for internal server errors"""
    
    def __init__(self, message: str = "Internal server error"):
        super().__init__(message=message, status_code=500)


class Unauthorized(APIException):
    """Raised when user is not authenticated"""
    
    def __init__(self, message: str = "Authentication required"):
        super().__init__(message=message, status_code=401)
