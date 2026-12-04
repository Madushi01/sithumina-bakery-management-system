
"use client";

import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./cart.css";

export default function CartPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    cartCount,
    cartTotal,
  } = useCart();

  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const getItemId = (item) => item.id ?? item._id;

  return (
    <main className="cart-page">
      <section className="cart-container">
        <div className="cart-page-heading">
          <h1>Shopping Cart</h1>
          <p>
            Review your selected bakery items before proceeding to checkout.
          </p>
        </div>

        {!isHydrated ? (
          <div className="empty-cart">
            <p>Loading your cart...</p>
          </div>
        ) : cartItems.length > 0 ? (
          <div className="cart-layout">

            {/* LEFT COLUMN: CART ITEMS */}
            <div className="cart-items-column">
              <div className="cart-section-header">
                <h2>Your Cart</h2>
                <span>
                  {cartCount} {cartCount === 1 ? "Item" : "Items"}
                </span>
              </div>

              <div className="cart-items-list">
                {cartItems.map((item, index) => {
                  const itemId = getItemId(item);
                  const itemPrice = Number(item.price) || 0;
                  const itemQty = Number(item.quantity) || 1;

                  // Unique key for each cart entry
                  const uniqueKey = `${itemId ?? "item"}-${index}`;

                  return (
                    <div className="cart-item-card" key={uniqueKey}>
                      <div className="cart-item-image">
                        <img
                          src={item.image || "/chocolate-cake.png"}
                          alt={item.name}
                        />
                      </div>

                      <div className="cart-item-details">
                        <h3>{item.name}</h3>

                        {item.description && (
                          <p className="item-description">
                            {item.description}
                          </p>
                        )}

                        <p className="item-price">
                          Rs. {itemPrice.toLocaleString()}
                        </p>

                        <div className="cart-item-actions">
                          <span className="quantity-label">Quantity</span>

                          <div className="quantity-control">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(
                                  itemId,
                                  Math.max(1, itemQty - 1)
                                )
                              }
                              disabled={itemQty <= 1}
                            >
                              −
                            </button>

                            <span>{itemQty}</span>

                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQuantity(itemId, itemQty + 1)
                              }
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="remove-button"
                            onClick={() => removeFromCart(itemId)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-subtotal">
                        <span>Item Total</span>
                        <strong>
                          Rs. {(itemPrice * itemQty).toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                href="/products"
                className="continue-shopping-link"
              >
                ← Continue Shopping
              </Link>
            </div>

            {/* RIGHT COLUMN: ORDER SUMMARY */}
            <aside className="cart-summary-card">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Total Items</span>
                <strong>{cartCount}</strong>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>
                  Rs. {cartTotal.toLocaleString()}
                </strong>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <span className="summary-note">
                  Calculated at checkout
                </span>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Estimated Total</span>
                <strong>
                  Rs. {cartTotal.toLocaleString()}
                </strong>
              </div>

              <button
                type="button"
                className="proceed-checkout-button"
                onClick={() => router.push("/checkout")}
              >
                Proceed to Checkout →
              </button>
            </aside>
          </div>
        ) : (
          /* EMPTY CART STATE */
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>

            <h2>Your Shopping Cart is Empty</h2>

            <p>
              You haven't added any delicious bakery items yet. Explore our
              products and find your favourites!
            </p>

            <Link
              href="/products"
              className="shop-now-button"
            >
              Explore Our Products
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
