<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CakeCustomization extends Model
{
    protected $fillable = [
        'order_id',
        'customer_name',
        'phone_number',
        'cake_type',
        'cake_size',
        'cake_flavour',
        'required_date',
        'design_description',
        'design_image',
        'review_status',
        'admin_notes',
    ];

    protected $casts = [
        'required_date' => 'date',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}