from flask_login import UserMixin

class User(UserMixin):
    def __init__(self, uid, data):
        self.id = uid
        self.email = data.get('email')
        self.nombre = data.get('nombre')
        self.rol = data.get('rol')
