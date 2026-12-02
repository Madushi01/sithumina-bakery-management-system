"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Status = "Available" | "Out of Stock";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  description?: string;
  status: Status;
  image: string;
};

const STORAGE_KEY = "sithumina-products-admin";

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Chocolate Cake",
    category: "Cake",
    price: 1500,
    description: "Fresh Chocolate Cake",
    status: "Available",
    image: "/products/download (7).png",
  },
  {
    id: 2,
    name: "Vanilla Cake",
    category: "Cake",
    price: 1200,
    description: "Soft vanilla sponge cake",
    status: "Available",
    image: "/products/download (10).png",
  },
  {
    id: 3,
    name: "Croissant",
    category: "Pastry",
    price: 500,
    description: "Buttery flaky croissant",
    status: "Available",
    image: "/products/download (12).png",
  },
  {
    id: 4,
    name: "Cupcake",
    category: "Sweets",
    price: 450,
    description: "Cupcake with creamy topping",
    status: "Out of Stock",
    image: "/products/download (14).png",
  },
];

/* ---------- Sidebar ---------- */

const iconProps = {
  width: 28,
  height: 28,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "#8b5e43",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const menuItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: (
      <svg {...iconProps}>
        <path d="M4 11l8-7 8 7" />
        <path d="M6 10v10h12V10" />
        <path d="M10 20v-6h4v6" />
      </svg>
    ),
  },
  {
    label: "Manage Orders",
    href: "/admin/orders",
    icon: (
      <svg {...iconProps}>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V3h6v1" />
        <path d="M9 10h6M9 14h6M9 18h4" />
      </svg>
    ),
  },
  {
    label: "Manage Products",
    href: "/admin/products",
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l8 4v10l-8 4-8-4V7l8-4z" />
        <path d="M4 7l8 4 8-4" />
        <path d="M12 11v10" />
      </svg>
    ),
  },
  {
    label: "Feedback",
    href: "/admin/feedback",
    icon: (
      <svg {...iconProps}>
        <path d="M4 20l1.5-4.5A8 8 0 1 1 9 19L4 20z" />
        <path d="M9 12h.01M12 12h.01M15 12h.01" />
      </svg>
    ),
  },
];

function Sidebar({ active }: { active: string }) {
  return (
    <aside style={styles.sidebar}>
      <nav style={styles.nav}>
        {menuItems.map((item) => {
          const isActive = item.label === active;

          return (
            <Link
              key={item.label}
              href={item.href}
              style={{
                ...styles.menuItem,
                background: isActive ? "#d9d9d9" : "transparent",
              }}
            >
              {item.icon}
              <span style={styles.menuLabel}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

/* ---------- Page ---------- */

export default function ManageProductsPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loaded, setLoaded] = useState(false);

  const [view, setView] = useState<"list" | "form">("list");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("Available");
  const [image, setImage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setProducts(parsed);
        }
      }
    } catch (err) {
      console.error("Could not load saved products:", err);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (err) {
      console.error("Could not save products to localStorage:", err);
    }
  }, [products, loaded]);

  const resetForm = () => {
    setName("");
    setCategory("");
    setPrice("");
    setDescription("");
    setStatus("Available");
    setImage("");
    setEditingId(null);
  };

  const closeForm = () => {
    resetForm();
    setView("list");
  };

  const openAddForm = () => {
    resetForm();
    setView("form");
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setDescription(product.description ?? "");
    setStatus(product.status);
    setImage(product.image);
    setView("form");
  };

  const handleImageUpload = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file (JPG or PNG).");
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      alert("Please choose an image smaller than 1.5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !category || !price || Number(price) <= 0) {
      alert("Please enter a valid product name, category and price.");
      return;
    }

    const productData: Product = {
      id: editingId ?? Date.now(),
      name: name.trim(),
      category,
      price: Number(price),
      description: description.trim(),
      status,
      image: image || "/products/download (7).png",
    };

    if (editingId !== null) {
      setProducts((old) =>
        old.map((product) => (product.id === editingId ? productData : product))
      );
      alert("Product updated successfully!");
    } else {
      setProducts((old) => [...old, productData]);
      alert("Product added successfully!");
    }

    closeForm();
  };

  const deleteProduct = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmed) {
      setProducts((old) => old.filter((product) => product.id !== id));
    }
  };

  const isEditing = editingId !== null;

  return (
    <div style={styles.layout}>
      <Sidebar active="Manage Products" />

      <main style={styles.page}>
        {view === "form" && (
          <>
            <h1 style={styles.heading}>
              {isEditing ? "Edit Product" : "Add New Product"}
            </h1>

            <form onSubmit={saveProduct} style={styles.formLayout}>
              <div style={styles.imageColumn}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg"
                  style={{ display: "none" }}
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />

                {image ? (
                  <div style={styles.imageBoxFilled}>
                    <img
                      src={image}
                      alt="Product preview"
                      style={styles.previewImage}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={styles.imageBoxEmpty}
                    aria-label="Upload product image"
                  >
                    <svg
                      width="62"
                      height="62"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#8b5e43"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="4" width="18" height="16" rx="2.5" />
                      <circle cx="9" cy="10" r="1.3" fill="#8b5e43" />
                      <path d="M4 18l5-5 3 3 3-3 5 5" fill="#8b5e43" />
                    </svg>
                    <span style={styles.imageHint}>[JPG, PNG]</span>
                  </button>
                )}

                {image && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={styles.changeImageButton}
                  >
                    Change Image
                  </button>
                )}
              </div>

              <div style={styles.fieldsColumn}>
                <div style={styles.fieldRow}>
                  <label style={styles.fieldLabel} htmlFor="name">
                    Product Name <span style={styles.required}>*</span>
                  </label>
                  <input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter product name"
                    style={styles.fieldInput}
                  />
                </div>

                <div style={styles.fieldRow}>
                  <label style={styles.fieldLabel} htmlFor="category">
                    Category <span style={styles.required}>*</span>
                  </label>
                  <select
                    id="category"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{
                      ...styles.fieldInput,
                      color: category ? "#111" : "#777",
                    }}
                  >
                    <option value="" disabled>
                      Select category
                    </option>
                    <option value="Cake">Cake</option>
                    <option value="Pastry">Pastry</option>
                    <option value="Sweets">Sweets</option>
                  </select>
                </div>

                <div style={styles.fieldRow}>
                  <label style={styles.fieldLabel} htmlFor="price">
                    Price (Rs.) <span style={styles.required}>*</span>
                  </label>
                  <input
                    id="price"
                    required
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Enter price"
                    style={styles.fieldInput}
                  />
                </div>

                <div style={{ ...styles.fieldRow, alignItems: "flex-start" }}>
                  <label style={styles.fieldLabel} htmlFor="description">
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter description"
                    style={{ ...styles.fieldInput, height: "72px", resize: "none" }}
                  />
                </div>

                <div style={styles.fieldRow}>
                  <label style={styles.fieldLabel} htmlFor="availability">
                    Availability
                  </label>
                  <select
                    id="availability"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Status)}
                    style={styles.fieldInput}
                  >
                    <option value="Available">Available</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                <div style={styles.formButtons}>
                  <button type="submit" style={styles.saveButton}>
                    {isEditing ? "Update Product" : "Save Product"}
                  </button>

                  <button type="button" onClick={closeForm} style={styles.cancelButton}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </>
        )}

        {view === "list" && (
          <>
            <h1 style={styles.heading}>Manage Products</h1>

            <div style={styles.addRow}>
              <button type="button" onClick={openAddForm} style={styles.addButton}>
                + Add Products
              </button>
            </div>

            <div style={styles.tableScroll}>
              <div style={styles.tableWrap}>
                <div style={styles.tableHead}>
                  <span style={{ ...styles.headCell, flex: 2.2 }}>Product</span>
                  <span style={{ ...styles.headCell, flex: 1.2 }}>Category</span>
                  <span style={{ ...styles.headCell, flex: 1.2 }}>Total</span>
                  <span style={{ ...styles.headCell, flex: 1.4 }}>Status</span>
                  <span style={{ ...styles.headCell, flex: 1.2 }}>Action</span>
                </div>

                {products.map((product) => (
                  <div key={product.id} style={styles.row}>
                    <div style={{ ...styles.cell, flex: 2.2, gap: "22px" }}>
                      <img
                        src={product.image}
                        alt={product.name}
                        style={styles.productImage}
                      />
                      <span style={styles.productName}>{product.name}</span>
                    </div>

                    <span style={{ ...styles.cell, flex: 1.2 }}>
                      {product.category}
                    </span>

                    <span style={{ ...styles.cell, flex: 1.2 }}>
                      Rs. {product.price.toLocaleString("en-LK")}
                    </span>

                    <span style={{ ...styles.cell, flex: 1.4 }}>
                      {product.status}
                    </span>

                    <div style={{ ...styles.cell, flex: 1.2, gap: "14px" }}>
                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        style={styles.iconButton}
                        aria-label={`Edit ${product.name}`}
                        title="Edit"
                      >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="#8b5e43">
                          <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteProduct(product.id)}
                        style={styles.iconButton}
                        aria-label={`Delete ${product.name}`}
                        title="Delete"
                      >
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#d92d20"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="M6 6l1 14h10l1-14" />
                          <path d="M10 10v7M14 10v7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}

                {products.length === 0 && (
                  <p style={{ padding: "25px", textAlign: "center", color: "#777" }}>
                    No products found.
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  layout: {
    display: "flex",
    minHeight: "100vh",
    background: "#ffffff",
    fontFamily: "Poppins, Arial, sans-serif",
  },
  sidebar: {
    width: "260px",
    flexShrink: 0,
    background: "#fff4ec",
    padding: "60px 4px 0",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    padding: "12px 18px",
    borderRadius: "8px",
    textDecoration: "none",
  },
  menuLabel: {
    color: "#8b5e43",
    fontSize: "18px",
    fontWeight: 700,
  },
  page: {
    flex: 1,
    minWidth: 0,
    color: "#111111",
    padding: "60px 3% 40px 40px",
  },
  heading: {
    fontSize: "38px",
    fontWeight: 800,
    margin: "0 0 15px",
  },
  formLayout: {
    display: "flex",
    gap: "30px",
    alignItems: "flex-start",
    flexWrap: "wrap",
    marginTop: "70px",
  },
  imageColumn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    width: "190px",
  },
  imageBoxEmpty: {
    width: "190px",
    height: "200px",
    background: "#fff4ec",
    border: "1px solid #333333",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "28px",
    cursor: "pointer",
    padding: 0,
  },
  imageBoxFilled: {
    width: "190px",
    height: "195px",
    background: "#ffffff",
    border: "1px solid #333333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  imageHint: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#111111",
  },
  changeImageButton: {
    background: "#ffffff",
    color: "#111111",
    border: "1px solid #8b5e43",
    borderRadius: "5px",
    padding: "8px 14px",
    fontSize: "13px",
    cursor: "pointer",
  },
  fieldsColumn: {
    flex: 1,
    minWidth: "340px",
    maxWidth: "780px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  fieldRow: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  fieldLabel: {
    width: "130px",
    flexShrink: 0,
    fontSize: "13px",
    fontWeight: 700,
    color: "#111111",
  },
  required: {
    color: "#d92d20",
    marginLeft: "4px",
  },
  fieldInput: {
    flex: 1,
    boxSizing: "border-box",
    background: "#f2f2f2",
    border: "none",
    borderRadius: "5px",
    padding: "11px 14px",
    fontSize: "13px",
    fontFamily: "inherit",
    color: "#111111",
    outline: "none",
  },
  formButtons: {
    display: "flex",
    alignItems: "center",
    gap: "60px",
    marginTop: "25px",
    paddingLeft: "150px",
  },
  saveButton: {
    background: "#8b5e43",
    color: "#ffffff",
    border: "none",
    borderRadius: "5px",
    padding: "9px 14px",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
  },
  cancelButton: {
    background: "#ffffff",
    color: "#111111",
    border: "1px solid #8b5e43",
    borderRadius: "5px",
    padding: "9px 42px",
    fontSize: "13px",
    cursor: "pointer",
  },
  addRow: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "25px",
  },
  addButton: {
    background: "#8b5e43",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    padding: "13px 14px",
    fontSize: "18px",
    fontWeight: 700,
    cursor: "pointer",
  },
  tableScroll: {
    width: "100%",
    overflowX: "auto",
  },
  tableWrap: {
    width: "100%",
    minWidth: "650px",
  },
  tableHead: {
    display: "flex",
    alignItems: "center",
    background: "#d9d9d9",
    padding: "14px 10px",
    borderRadius: "4px 4px 0 0",
  },
  headCell: {
    textAlign: "center",
    fontSize: "15px",
    fontWeight: 700,
  },
  row: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #222222",
    borderRadius: "6px",
    padding: "10px",
    marginTop: "4px",
    background: "#ffffff",
  },
  cell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    fontWeight: 600,
    textAlign: "center",
  },
  productImage: {
    width: "55px",
    height: "50px",
    objectFit: "contain",
  },
  productName: {
    fontSize: "13px",
    fontWeight: 700,
    minWidth: "110px",
    textAlign: "left",
  },
  iconButton: {
    background: "transparent",
    border: "none",
    padding: "4px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
};
