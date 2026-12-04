<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'order_number',
        'customer_name',
        'customer_email',
        'customer_phone',
        'order_type',
        'delivery_address',
        'pickup_date',
        'subtotal',
        'delivery_fee',
        'total_amount',
        'payment_method',
        'payment_status',
        'status',
        'notes',
        'delivery_person_name',
        'delivery_person_phone',
        'delivery_status',
    ];

    protected $casts = [
        'pickup_date' => 'datetime',
        'subtotal' => 'decimal:2',
        'delivery_fee' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    // Customer who placed the order
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Order items
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    // Cake customization requests
    public function cakeCustomizations(): HasMany
    {
        return $this->hasMany(CakeCustomization::class);
    }
}
