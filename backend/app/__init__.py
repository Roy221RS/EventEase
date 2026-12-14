from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from app.config import Config
from app.utils.responses import error_response


jwt = JWTManager()


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, resources={r"/api/*": {"origins": app.config.get("FRONTEND_ORIGIN", "http://localhost:5173")}})
    jwt.init_app(app)

    register_error_handlers(app)
    register_blueprints(app)

    @app.get("/api/health")
    def health():
        return {"success": True, "message": "EventEase API is running", "data": {"status": "ok"}}

    return app


def register_blueprints(app):
    from app.blueprints.auth.routes import auth_bp
    from app.blueprints.student.routes import student_bp
    from app.blueprints.admin.routes import admin_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(student_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")


def register_error_handlers(app):
    @app.errorhandler(400)
    def bad_request(_err):
        return error_response("Bad request", 400)

    @app.errorhandler(404)
    def not_found(_err):
        return error_response("Resource not found", 404)

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return error_response("Method not allowed", 405)

    @app.errorhandler(500)
    def internal_error(_err):
        return error_response("Internal server error", 500)

    @jwt.unauthorized_loader
    def missing_token(_reason):
        return error_response("Authentication required", 401)

    @jwt.invalid_token_loader
    def invalid_token(_reason):
        return error_response("Invalid authentication token", 401)

    @jwt.expired_token_loader
    def expired_token(_jwt_header, _jwt_payload):
        return error_response("Authentication token has expired", 401)

    @jwt.needs_fresh_token_loader
    def needs_fresh(_jwt_header, _jwt_payload):
        return error_response("Fresh authentication token required", 401)
