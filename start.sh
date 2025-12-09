#!/bin/sh
set -e

python Backend/manage.py migrate --noinput

python -m http.server 5173 --directory Frontend/dist &

python Backend/manage.py runserver 0.0.0.0:8000
