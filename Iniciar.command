#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
echo "Mantén esta ventana abierta. Para detener Pulso pulsa Control + C."
echo "Abre http://127.0.0.1:4381 en tu navegador. Para el primer acceso consulta la carpeta datos."
exec node server.mjs
