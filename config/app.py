# Configuración general de la aplicación

import os

class Config:
    """Configuración base de la aplicación"""
    SECRET_KEY = "clave_secreta_agromarket"
    
    # Configuración de desarrollo
    DEBUG = True
    TESTING = False
    
    # Configuración del servidor
    HOST = "127.0.0.1"
    PORT = 5000
    
   
    
    # Configuración de Flask-Mail
    MAIL_SERVER = os.environ.get('MAIL_SERVER') or 'smtp.gmail.com'
    MAIL_PORT = int(os.environ.get('MAIL_PORT') or 587)
    MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', 'true').lower() in ['true', 'on', '1']
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME') or 'agromarket559@gmail.com'  # ⬅️ Reemplaza con tu email de Gmail
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD') or 'xnzf mxvp vjbi iioj'  # Contraseña de aplicación (sin espacios)
    MAIL_DEFAULT_SENDER = os.environ.get('MAIL_DEFAULT_SENDER') or 'AgroMarket <agromarket559@gmail.com>'  # ⬅️ Reemplaza con tu email
    

class DevelopmentConfig(Config):
    """Configuración para desarrollo"""
    DEBUG = True

class ProductionConfig(Config):
    """Configuración para producción"""
    DEBUG = False
    
    # En producción, usar variables de entorno
    SECRET_KEY = os.environ.get('SECRET_KEY') or "clave_super_secreta_produccion"
    HOST = os.environ.get('HOST') or '0.0.0.0'
    PORT = int(os.environ.get('PORT') or 5000)

# Configuración por defecto
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
