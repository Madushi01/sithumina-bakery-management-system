<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class CustomerAuthController extends Controller
{
    // Customer Registration
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $customer = User::create([
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => 'customer',
        ]);

        $token = $customer->createToken('customer-token')->plainTextToken;

        return response()->json([
            'message' => 'Customer registered successfully.',
            'customer' => $customer,
            'token' => $token,
        ], 201);
    }

    // Customer Login
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $customer = User::where('email', $validated['email'])->first();

        if (
            !$customer ||
            $customer->role !== 'customer' ||
            !Hash::check($validated['password'], $customer->password)
        ) {
            throw ValidationException::withMessages([
                'email' => ['The provided customer credentials are incorrect.'],
            ]);
        }

        $token = $customer->createToken('customer-token')->plainTextToken;

        return response()->json([
            'message' => 'Customer login successful.',
            'customer' => $customer,
            'token' => $token,
        ]);
    }

    // Get Logged-in Customer
    public function me(Request $request)
    {
        return response()->json([
            'customer' => $request->user(),
        ]);
    }

    // Customer Logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Customer logged out successfully.',
        ]);
    }
}
