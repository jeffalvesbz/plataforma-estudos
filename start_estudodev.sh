#!/bin/bash
set -euo pipefail

python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
pushd backend
python manage.py migrate
popd
pushd frontend
npm install
popd
