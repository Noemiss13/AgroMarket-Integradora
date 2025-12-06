# modules/admin/__init__.py
from flask import Blueprint

admin_bp = Blueprint(
    "admin_bp", __name__,
    template_folder="templates",  # buscará plantillas en modules/admin/templates
    static_folder="../../static"  # opcional: si quieres usar /static
)

from . import routes  # importa las rutas para que se registren
