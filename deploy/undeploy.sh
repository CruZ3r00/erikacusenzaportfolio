#!/usr/bin/env bash
# Toglie il portfolio da internet: spegne il sito in nginx, poi chiede se cancellare anche certificato e cartella.
# Uso, sul server:  bash /var/www/erikacusenzaportfolio/deploy/undeploy.sh
#
# Rimetterlo online, se cartella e certificato ci sono ancora:
#   sudo ln -s /etc/nginx/sites-available/erika-cusenza.comfortables.eu.conf /etc/nginx/sites-enabled/
#   sudo nginx -t && sudo systemctl reload nginx
# Se li hai cancellati, rifai i passi della prima volta in cima a deploy.sh.
# L'indirizzo sparisce del tutto solo cancellando il record DNS di erika-cusenza.comfortables.eu:
# finché c'è, a quell'indirizzo risponde il sito predefinito del server.
set -euo pipefail

name=erika-cusenza.comfortables.eu
available=/etc/nginx/sites-available/$name.conf
enabled=/etc/nginx/sites-enabled/$name.conf
dir=$(cd "$(dirname "$0")/.." && pwd)

ask() {
  local answer=
  read -rp "$1 [s/N] " answer || true
  [[ $answer == [sS]* ]]
}

if [ -L "$enabled" ] || [ -e "$enabled" ]; then
  sudo rm "$enabled"
  if sudo nginx -t; then
    sudo systemctl reload nginx
    echo "nginx: sito spento, la config resta in $available"
  else
    # il test fallisce per colpa d'altro: si torna com'era invece di lasciare nginx a metà
    sudo ln -s "$available" "$enabled"
    echo "nginx: la config del server non passa il test, ho rimesso il sito com'era" >&2
    exit 1
  fi
else
  echo "nginx: il sito era già spento"
fi

# senza sito certbot continuerebbe a rinnovare un certificato che non serve più
if sudo test -e "/etc/letsencrypt/renewal/$name.conf" && ask "certbot: cancello il certificato di $name?"; then
  sudo certbot delete --cert-name "$name" --non-interactive
fi

# per ultimo: questo script sta nella cartella che cancella (bash lo ha già aperto, quindi arriva in fondo)
if ask "cancello anche $dir e $available? Per tornare online servirà rifare tutto da capo"; then
  sudo rm -f "$available"
  sudo rm -rf -- "$dir"
  echo "cancellati $dir e $available"
fi
