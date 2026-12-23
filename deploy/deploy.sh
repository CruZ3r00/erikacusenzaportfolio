#!/usr/bin/env bash
# Aggiorna il portfolio sul server: pull da GitHub, copia accanto al sito online, scambio, config nginx.
# Uso, sul server:  bash /var/www/erikacusenzaportfolio/deploy/deploy.sh
# Il sito è già pronto nel repository: non servono Node, Python o build.
#
# Prima volta (una sola). Il DNS è a posto: erika-cusenza.comfortables.eu risponde già con l'IP del server.
#   1. sudo mkdir -p /var/www/erikacusenzaportfolio && sudo chown "$USER": /var/www/erikacusenzaportfolio
#      git clone https://github.com/CruZ3r00/erikacusenzaportfolio.git /var/www/erikacusenzaportfolio
#   2. bash /var/www/erikacusenzaportfolio/deploy/deploy.sh
#   3. sudo certbot certonly --nginx -d erika-cusenza.comfortables.eu --deploy-hook "systemctl reload nginx"
#   4. sudo cp /var/www/erikacusenzaportfolio/deploy/nginx/erika-cusenza.comfortables.eu.conf /etc/nginx/sites-available/
#      sudo ln -s /etc/nginx/sites-available/erika-cusenza.comfortables.eu.conf /etc/nginx/sites-enabled/
#      sudo nginx -t && sudo systemctl reload nginx
#
# Tornare alla versione prima:  cd /var/www/erikacusenzaportfolio && mv dist dist-bad && mv dist-prev dist
# Togliere il sito da internet:  bash /var/www/erikacusenzaportfolio/deploy/undeploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

# bash ha già aperto la versione vecchia di questo file: dopo il pull riparte da quella nuova
if [ "${1:-}" != pulled ]; then
  git pull --ff-only
  exec bash deploy/deploy.sh pulled
fi

# online va solo quello che serve al browser: sorgenti, brief e prove restano fuori.
# -p tiene le date: le immagini non cambiate restano nella cache di chi è già passato
rm -rf dist-next
mkdir dist-next
(cd scrollcraft/builds/erika-cusenza && cp -rp ./*.html ./*.css ./*.js assets fonts licenze ../../../dist-next/)

# lo scambio sono due rename: il sito non resta mai senza file durante la copia
rm -rf dist-prev
if [ -d dist ]; then mv dist dist-prev; fi
mv dist-next dist
echo "online: $(git log -1 --format='%h %s')"

# nginx: chi può pushare non deve poter cambiare il server, quindi la config nuova si installa solo dopo un sì
new=deploy/nginx/erika-cusenza.comfortables.eu.conf
live=/etc/nginx/sites-available/erika-cusenza.comfortables.eu.conf
if [ ! -e "$live" ]; then
  echo "nginx: config non ancora installata, vedi i passi 3 e 4 in cima a questo file"
elif ! diff -u "$live" "$new"; then
  answer=
  read -rp "nginx: installo la config del repo (righe + al posto delle righe -)? [s/N] " answer || true
  if [[ $answer != [sS]* ]]; then
    echo "nginx: lasciata com'era"
    exit
  fi
  sudo cp "$live" "$live.prev"
  sudo cp "$new" "$live"
  if sudo nginx -t; then
    sudo systemctl reload nginx
    echo "nginx: aggiornato, la config di prima è in $live.prev"
  else
    sudo cp "$live.prev" "$live"
    echo "nginx: la config nuova non passa il test, ho rimesso quella di prima" >&2
    exit 1
  fi
fi
