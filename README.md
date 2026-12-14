# Sitio de los QR del cuaderno (Camp Gan Israel Barcelona)
- Cada día y grupo tiene su propia dirección secreta (carpeta de 6 letras, ver tools/make_qr.py). La raíz no enlaza a ningún día.
- El niño entra con usuario + código (hoja "Usuarios"). Solo cuenta la primera respuesta a cada pregunta.
- Servidor: tools/server.gs = Google Apps Script (aplicación web) sobre la hoja de Google:
  Usuarios (usuario, codigo, nombre, grupo, prueba=SI salta el horario y no sale en la tabla),
  Dias (grupo, dia, clave, fecha; abierto de 06:00 a 24:00 hora de Madrid), Preguntas (las respuestas no llegan al navegador),
  Config (puntos_correcta, puntos_bonus), Respuestas (cada respuesta con sus puntos).
- Contenido fijo: assets/data.js (nombres, portadas, VIDEO = ID de YouTube no listado, API = URL del servidor).
- QR: python3 tools/make_qr.py ganisraelbcn.com <carpeta>. Hosting: GitHub Pages + dominio propio (CNAME).
