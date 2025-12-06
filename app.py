# Aplicación principal de AgroMarket
# Usa Firebase Firestore como base de datos

from flask import Flask, render_template, send_from_directory
from flask_mail import Mail
from flask_login import LoginManager
from config.app import config
from firebase_admin import firestore

# Importar blueprints de módulos
from modules.auth.routes import auth_bp
from modules.comprador.routes import comprador
from modules.vendedor.routes import vendedor_bp
from modules.general.routes import general_bp
from modules.admin.routes import admin_bp

# Inicializar extensiones
mail = Mail()
login_manager = LoginManager()


# 🟩 NUEVO: Función necesaria para Flask-Login
@login_manager.user_loader
def load_user(user_id):
    """Carga el usuario desde Firestore según su UID"""
    try:
        db = firestore.client()
        user_ref = db.collection('usuarios').document(user_id)
        user_doc = user_ref.get()
        if user_doc.exists:
            user_data = user_doc.to_dict()
            user_data["id"] = user_id
            return user_data  # Flask-Login lo usa para mantener sesión activa
        return None
    except Exception as e:
        print(f"⚠️ Error cargando usuario: {e}")
        return None


def create_app(config_name='development'):
    """Factory para crear la aplicación Flask"""
    app = Flask(__name__)
    
    # Configuración
    app.config.from_object(config[config_name])

    # 🔐 Clave secreta para sesiones seguras y persistentes
    app.secret_key = "clave_super_segura_agromarket_2025"
    app.config['SESSION_PERMANENT'] = True
    app.config['PERMANENT_SESSION_LIFETIME'] = 3600  # 1 hora
    
    # Inicializar Flask-Mail
    mail.init_app(app)

    # Inicializar LoginManager
    login_manager.init_app(app)
    login_manager.login_view = 'auth_bp.login'
    login_manager.login_message = "Por favor inicia sesión para continuar."
    login_manager.login_message_category = "info"

    # Registrar blueprints
    app.register_blueprint(general_bp)
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(vendedor_bp, url_prefix="/vendedor")
    app.register_blueprint(comprador, url_prefix="/comprador")
    app.register_blueprint(admin_bp, url_prefix="/admin")

    # Ruta adicional para registro sin prefijo
    @app.route("/register", methods=["GET", "POST"])
    def register():
        """Página de registro - Firebase maneja el registro en el frontend"""
        return render_template("auth/register.html")
    

# ===== Ruta para Service Worker (desde raíz del proyecto) =====
    @app.route('/service-worker.js')
    def sw():
        return send_from_directory(app.root_path, 'service-worker.js')

# ===== Ruta para Manifest (desde raíz del proyecto) =====
    @app.route('/manifest.json')
    def manifest():
        return send_from_directory(app.root_path, 'manifest.json', mimetype='application/json')




    # Ruta para manejar errores 404
    @app.errorhandler(404)
    def not_found(error):
        return render_template("general/informacion.html"), 404

    return app


# Crear la aplicación
app = create_app()

# 👇 Esto permite importar el login_manager en otros módulos si se necesita
from modules.auth import routes as auth_routes
auth_routes.login_manager = login_manager


# ---------------------------
# EJECUTAR LA APP
# ---------------------------
if __name__ == "__main__":
    import os
    port = int(os.environ.get('PORT', 5001))
    app.run(debug=True, host="127.0.0.1", port=port)
