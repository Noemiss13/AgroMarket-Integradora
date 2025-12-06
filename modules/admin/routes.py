from flask import Blueprint, render_template, request, redirect, url_for, session, flash
import firebase_admin
from firebase_admin import auth, firestore, credentials
import os

admin_bp = Blueprint(
    'admin_bp',
    __name__,
    url_prefix='/admin',
    template_folder='templates',
)

def init_firebase():
    if not firebase_admin._apps:
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        
        cred_path = os.path.join(base_dir, "credentials", "agromarket-625b2-firebase-adminsdk-fbsvc-3fd05ee13b.json")

        print("🔍 Ruta absoluta usada:", cred_path)

        if not os.path.exists(cred_path):
            raise FileNotFoundError(f"❌ No se encuentra el archivo de credenciales en:\n{cred_path}")

        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred)
        print("✅ Firebase Admin inicializado correctamente")

def get_db():
    init_firebase()
    return firestore.client()

@admin_bp.route('/login', methods=['GET', 'POST'])
def login_admin():
    db = get_db()

    if request.method == 'POST':
        email = request.form['email']
        password = request.form['password']

        try:
            user = auth.get_user_by_email(email)
            user_doc = db.collection('usuarios').document(user.uid).get()

            if user_doc.exists:
                data = user_doc.to_dict()
                if data.get('rol') == 'administrador':
                    session['admin_uid'] = user.uid
                    flash('Inicio de sesión exitoso', 'success')
                    return redirect(url_for('admin_bp.panel_admin'))
                else:
                    flash('Este usuario no es administrador.', 'danger')
            else:
                flash('No se encontró el usuario en Firestore.', 'danger')

        except Exception as e:
            flash(f'Error: {e}', 'danger')

    # ✔ LOGIN REAL
    return render_template('auth/login.html')


@admin_bp.route('/panel')
def panel_admin():
    if 'admin_uid' not in session:
        return redirect(url_for('admin_bp.login_admin'))

    db = get_db()

    vendedores_ref = db.collection('usuarios')\
        .where('rol', '==', 'vendedor')\
        .where('estado', '==', 'pendiente')\
        .stream()

    vendedores = [v.to_dict() | {'id': v.id} for v in vendedores_ref]

    # ✔ ARCHIVO REAL: panel.html
    return render_template('admin/panel.html', vendedores=vendedores)

@admin_bp.route('/validar/<vendedor_id>/<accion>', methods=['POST'])
def validar_vendedor(vendedor_id, accion):
    if 'admin_uid' not in session:
        return redirect(url_for('admin_bp.login_admin'))

    db = get_db()
    estado = 'aprobado' if accion == 'aprobar' else 'rechazado'

    db.collection('usuarios').document(vendedor_id).update({'estado': estado})

    flash(f'Vendedor {accion} con éxito.', 'success')
    return redirect(url_for('admin_bp.panel_admin'))
