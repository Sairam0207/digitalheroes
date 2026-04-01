from flask import Flask
from flask_cors import CORS

from .routes.admin import admin_bp
from .routes.charities import charities_bp
from .routes.draws import draws_bp
from .routes.health import health_bp
from .routes.notifications import notifications_bp
from .routes.scores import scores_bp
from .routes.subscriptions import subscriptions_bp
from .routes.winners import winners_bp


def create_app():
    app = Flask(__name__)
    CORS(app)

    app.register_blueprint(health_bp)
    app.register_blueprint(scores_bp, url_prefix="/scores")
    app.register_blueprint(charities_bp, url_prefix="/charities")
    app.register_blueprint(draws_bp, url_prefix="/draws")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    app.register_blueprint(subscriptions_bp, url_prefix="/subscriptions")
    app.register_blueprint(winners_bp, url_prefix="/winners")
    app.register_blueprint(notifications_bp, url_prefix="/notifications")

    return app
