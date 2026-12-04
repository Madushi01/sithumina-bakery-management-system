<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cake_customizations', function (Blueprint $table) {
            $table->id();

            // Link to an order when one is created
            $table->foreignId('order_id')
                ->nullable()
                ->constrained('orders')
                ->nullOnDelete();

            // Customer details
            $table->string('customer_name');
            $table->string('phone_number', 30);

            // Cake requirements
            $table->string('cake_type');
            $table->string('cake_size');
            $table->string('cake_flavour');
            $table->date('required_date');
            $table->text('design_description');

            // Optional uploaded design image
            $table->string('design_image')->nullable();

            // Admin review
            $table->string('review_status')->default('Pending');
            $table->text('admin_notes')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cake_customizations');
    }
};