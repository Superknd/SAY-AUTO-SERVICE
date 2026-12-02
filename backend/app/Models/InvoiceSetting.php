<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvoiceSetting extends Model
{
    protected $fillable = [
        'id',
        'conditions',
        'taxes',
        'stamp_path',
    ];

    protected function casts(): array
    {
        return [
            'taxes' => 'array',
        ];
    }
}
