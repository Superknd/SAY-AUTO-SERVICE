# Backend SAY AUTO SERVICE

API REST réalisée avec Laravel 12, PHP 8.2+, MySQL 8+ et Laravel Sanctum.

La configuration MySQL, les migrations, les endpoints et la procédure de création du compte administrateur sont documentés dans le [README du projet](../README.md#backend-laravel-et-base-mysql).

Après avoir configuré `backend/.env` :

```bash
composer install
php artisan migrate --seed
php artisan serve
```

L'API locale est disponible sur `http://127.0.0.1:8000/api/v1`. Les jetons d'administration sont retournés par `POST /auth/login` et doivent être transmis dans l'en-tête `Authorization: Bearer <jeton>`.
