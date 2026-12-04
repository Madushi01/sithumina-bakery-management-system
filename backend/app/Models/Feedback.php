<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    protected $table = 'feedback';

    protected $fillable = [
        'customer_name',
        'customer_email',
        'rating',
        'comment',
    ];
}