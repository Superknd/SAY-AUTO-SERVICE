<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class TestAdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $host = strtolower((string) config('database.connections.mysql.host'));

        if (
            ! app()->environment('local')
            || config('database.default') !== 'mysql'
            || ! in_array($host, ['127.0.0.1', 'localhost', '::1'], true)
        ) {
            throw new RuntimeException('Le compte administrateur de test ne peut être créé que sur MySQL local.');
        }

        $name = config('test_accounts.admin.name');
        $email = config('test_accounts.admin.email');
        $password = config('test_accounts.admin.password');

        if (! $name || ! $email || ! $password) {
            throw new RuntimeException(
                'Configurez TEST_ADMIN_NAME, TEST_ADMIN_EMAIL et TEST_ADMIN_PASSWORD dans backend/.env.'
            );
        }

        User::updateOrCreate(
            ['email' => $email],
            ['name' => $name, 'password' => $password, 'is_admin' => true]
        );
    }
}
