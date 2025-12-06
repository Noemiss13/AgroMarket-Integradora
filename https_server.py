import http.server
import ssl
import os

# Archivo principal de tu web (ajusta si está en otra carpeta)
INDEX_FILE = "templates/informacion.html"

class MyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/':
            self.path = INDEX_FILE
        return http.server.SimpleHTTPRequestHandler.do_GET(self)

# Dirección y puerto
server_address = ('', 4443)
httpd = http.server.HTTPServer(server_address, MyHandler)

# Configuración SSL moderna
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain(certfile='localhost-cert.pem', keyfile='localhost-key.pem')

# Asocia el contexto SSL al socket
httpd.socket = context.wrap_socket(httpd.socket, server_side=True)

print("🚀 Servidor HTTPS corriendo en: https://localhost:4443")
print("📁 Sirviendo desde:", os.getcwd())

httpd.serve_forever()
