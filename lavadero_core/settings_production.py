import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

from .settings import *


def required_environment_value(name):
    value = os.environ.get(name, '').strip()
    if not value:
        raise ImproperlyConfigured(f'{name} must be configured for production.')
    return value


def environment_bool(name, default):
    value = os.environ.get(name)
    if value is None:
        return default
    normalized = value.strip().lower()
    if normalized in {'1', 'true', 'yes', 'on'}:
        return True
    if normalized in {'0', 'false', 'no', 'off'}:
        return False
    raise ImproperlyConfigured(f'{name} must be set to a boolean value.')


DEBUG = False
SECRET_KEY = required_environment_value('DJANGO_SECRET_KEY')
if len(SECRET_KEY) < 50:
    raise ImproperlyConfigured('DJANGO_SECRET_KEY must contain at least 50 characters.')

ALLOWED_HOSTS = [
    host.strip()
    for host in required_environment_value('DJANGO_ALLOWED_HOSTS').split(',')
    if host.strip()
]
if not ALLOWED_HOSTS or '*' in ALLOWED_HOSTS:
    raise ImproperlyConfigured('DJANGO_ALLOWED_HOSTS must list explicit hostnames; wildcards are not allowed.')

CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get('DJANGO_CSRF_TRUSTED_ORIGINS', '').split(',')
    if origin.strip()
]

database_path = Path(required_environment_value('DJANGO_SQLITE_PATH'))
if not database_path.is_absolute():
    raise ImproperlyConfigured('DJANGO_SQLITE_PATH must be an absolute path on persistent storage.')
DATABASES['default']['NAME'] = database_path

SECURE_SSL_REDIRECT = environment_bool('DJANGO_SECURE_SSL_REDIRECT', True)
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = int(os.environ.get('DJANGO_SECURE_HSTS_SECONDS', '0'))
SECURE_HSTS_INCLUDE_SUBDOMAINS = environment_bool('DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS', False)
SECURE_HSTS_PRELOAD = environment_bool('DJANGO_SECURE_HSTS_PRELOAD', False)
if SECURE_HSTS_SECONDS < 0:
    raise ImproperlyConfigured('DJANGO_SECURE_HSTS_SECONDS cannot be negative.')
if (SECURE_HSTS_INCLUDE_SUBDOMAINS or SECURE_HSTS_PRELOAD) and SECURE_HSTS_SECONDS == 0:
    raise ImproperlyConfigured('HSTS subdomain and preload options require a positive HSTS duration.')

if environment_bool('DJANGO_TRUST_PROXY_SSL_HEADER', False):
    # Enable only when the trusted proxy overwrites and controls X-Forwarded-Proto.
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

STATIC_ROOT = Path(required_environment_value('DJANGO_STATIC_ROOT'))

INITIAL_ADMIN_SETUP_TOKEN = os.environ.get('INITIAL_ADMIN_SETUP_TOKEN', '').strip()
