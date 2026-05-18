import type { UserPublic } from "@/types/user";
import type { Product, CreateProductInput, UpdateProductInput } from "@/types/product";
import type { Order, CreateOrderInput } from "@/types/order";

// ─── Error tipado ─────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ─── TODO: implementar apiFetch ───────────────────────────────────────────────
// Crea aquí la función central de fetch con las siguientes responsabilidades:
//
//  1. Leer la URL base desde process.env.NEXT_PUBLIC_API_URL (fallback: "http://localhost:3001")
//  2. Adjuntar el JWT en el header: Authorization: Bearer <accessToken>
//     - Importar getAccessToken() de @/lib/auth
//  3. Hacer el fetch a `${BASE_URL}${path}` con las opciones recibidas
//  4. Si la respuesta es 401 o 403 (AWS API Gateway devuelve 403 en tokens expirados):
//     - Limpiar la sesión con clearTokens() y redirigir a /auth/login
//     - Lanzar ApiError(status, "Session expired. Please log in again.")
//  5. Si !response.ok, parsear el body JSON y lanzar ApiError(status, body.message)
//  6. Si status 204 (No Content), retornar undefined as T
//  7. De lo contrario, retornar response.json() as Promise<T>
//
// Firma sugerida:
//   async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T>

// ─── Mock data ────────────────────────────────────────────────────────────────
// Datos de prueba para que la UI se vea funcional sin backend.
// Cuando conectes al backend real, elimina esta sección y reemplaza cada
// función con una llamada a apiFetch().

const MOCK_BUYER: UserPublic = {
  userId: "usr-buyer-001",
  email: "comprador@ejemplo.com",
  name: "Ana Martínez",
  role: "buyer",
  createdAt: "2024-01-10T08:00:00Z",
  updatedAt: "2024-01-10T08:00:00Z",
};

const MOCK_SELLER: UserPublic = {
  userId: "usr-vendor-001",
  email: "vendedor@ejemplo.com",
  name: "Carlos López",
  role: "seller",
  createdAt: "2024-01-05T08:00:00Z",
  updatedAt: "2024-01-05T08:00:00Z",
};

const MOCK_PRODUCTS: Product[] = [
  {
    productId: "prod-001",
    sellerId: "usr-vendor-001",
    name: "Laptop UltraBook Pro 15",
    description: "Intel Core i7, 16GB RAM, SSD 512GB, pantalla FHD. Perfecta para trabajo y diseño.",
    price: 18999,
    stock: 8,
    createdAt: "2024-02-01T09:00:00Z",
    updatedAt: "2024-02-01T09:00:00Z",
  },
  {
    productId: "prod-002",
    sellerId: "usr-vendor-001",
    name: "Audífonos Inalámbricos BT-500",
    description: "Cancelación de ruido activa, 30 horas de batería, conexión multidevice.",
    price: 1299,
    stock: 24,
    createdAt: "2024-02-05T11:00:00Z",
    updatedAt: "2024-02-05T11:00:00Z",
  },
  {
    productId: "prod-003",
    sellerId: "usr-vendor-002",
    name: "Smartphone Galaxy Ultra",
    description: "Pantalla AMOLED 6.7\", 256GB, cámara 200MP, batería 5000mAh.",
    price: 14500,
    stock: 3,
    createdAt: "2024-02-10T14:00:00Z",
    updatedAt: "2024-02-10T14:00:00Z",
  },
  {
    productId: "prod-004",
    sellerId: "usr-vendor-002",
    name: "Teclado Mecánico RGB TK-80",
    description: "Switches Cherry MX Red, iluminación RGB por tecla, USB-C desmontable.",
    price: 1899,
    stock: 15,
    createdAt: "2024-02-12T10:00:00Z",
    updatedAt: "2024-02-12T10:00:00Z",
  },
  {
    productId: "prod-005",
    sellerId: "usr-vendor-001",
    name: "Monitor 27\" 4K UHD",
    description: "Panel IPS, 144Hz, HDR400, puertos HDMI 2.1 y DisplayPort 1.4.",
    price: 6799,
    stock: 0,
    createdAt: "2024-02-15T08:00:00Z",
    updatedAt: "2024-02-15T08:00:00Z",
  },
  {
    productId: "prod-006",
    sellerId: "usr-vendor-002",
    name: "Mouse Inalámbrico Ergonómico",
    description: "Diseño ergonómico, 6 botones, receptor nano USB, batería recargable.",
    price: 649,
    stock: 40,
    createdAt: "2024-02-18T13:00:00Z",
    updatedAt: "2024-02-18T13:00:00Z",
  },
];

const MOCK_BUYER_ORDERS: Order[] = [
  {
    orderId: "ord-001",
    userId: "usr-buyer-001",
    items: [{ productId: "prod-001", quantity: 1, price: 18999 }],
    total: 18999,
    status: "pending",
    createdAt: "2024-03-01T12:00:00Z",
    updatedAt: "2024-03-01T12:00:00Z",
  },
  {
    orderId: "ord-002",
    userId: "usr-buyer-001",
    items: [
      { productId: "prod-002", quantity: 2, price: 1299 },
      { productId: "prod-006", quantity: 1, price: 649 },
    ],
    total: 3247,
    status: "completed",
    createdAt: "2024-03-05T09:30:00Z",
    updatedAt: "2024-03-05T09:30:00Z",
  },
  {
    orderId: "ord-003",
    userId: "usr-buyer-001",
    items: [{ productId: "prod-004", quantity: 1, price: 1899 }],
    total: 1899,
    status: "cancelled",
    createdAt: "2024-03-08T15:00:00Z",
    updatedAt: "2024-03-08T15:00:00Z",
  },
];

const MOCK_SELLER_ORDERS: Order[] = [
  {
    orderId: "ord-004",
    userId: "usr-buyer-002",
    items: [{ productId: "prod-001", quantity: 1, price: 18999 }],
    total: 18999,
    status: "pending",
    createdAt: "2024-03-10T10:00:00Z",
    updatedAt: "2024-03-10T10:00:00Z",
  },
  {
    orderId: "ord-005",
    userId: "usr-buyer-003",
    items: [{ productId: "prod-002", quantity: 3, price: 1299 }],
    total: 3897,
    status: "completed",
    createdAt: "2024-03-12T14:00:00Z",
    updatedAt: "2024-03-12T14:00:00Z",
  },
];

// Genera un JWT falso cuyo payload puede decodificarse con decodeTokenPayload().
// El tercer segmento es una firma inválida: el backend real siempre rechazaría este token.
function mockToken(userId: string, email: string, role: "buyer" | "seller"): string {
  const payload = { userId, email, role, iat: 1700000000, exp: 9999999999 };
  return `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify(payload))}.mock-signature`;
}

// ─── Auth API ─────────────────────────────────────────────────────────────────

export const authApi = {
  // POST /users/login
  // Body:    { email, password }
  // Returns: { accessToken: string }
  // TODO: reemplazar el cuerpo con apiFetch("/users/login", { method: "POST", body: ... })
  login(email: string, _password: string): Promise<{ accessToken: string }> {
    const isSeller = email.includes("vendedor") || email.includes("seller");
    const user = isSeller ? MOCK_SELLER : MOCK_BUYER;
    return Promise.resolve({ accessToken: mockToken(user.userId, user.email, user.role) });
  },

  // POST /users/register
  // Body:    { name, email, password, role }
  // Returns: { user: UserPublic }
  // TODO: reemplazar el cuerpo con apiFetch("/users/register", { method: "POST", body: ... })
  register(
    _name: string,
    _email: string,
    _password: string,
    _role: "buyer" | "seller"
  ): Promise<{ user: UserPublic }> {
    return Promise.resolve({ user: MOCK_BUYER });
  },
};

// ─── Users API ────────────────────────────────────────────────────────────────

export const usersApi = {
  // GET /users/{id}
  // Returns: { user: UserPublic }
  // TODO: reemplazar el cuerpo con apiFetch(`/users/${id}`)
  getUser(id: string): Promise<{ user: UserPublic }> {
    const user = id === MOCK_SELLER.userId ? MOCK_SELLER : MOCK_BUYER;
    return Promise.resolve({ user });
  },

  // PUT /users/{id}
  // Body:    { name }
  // Returns: { message: string }
  // TODO: reemplazar el cuerpo con apiFetch(`/users/${id}`, { method: "PUT", body: ... })
  updateUser(_id: string, _data: { name: string }): Promise<{ message: string }> {
    return Promise.resolve({ message: "Nombre actualizado (mock)" });
  },

  // DELETE /users/{id}
  // Returns: { message: string }
  // TODO: reemplazar el cuerpo con apiFetch(`/users/${id}`, { method: "DELETE" })
  deleteUser(_id: string): Promise<{ message: string }> {
    return Promise.resolve({ message: "Cuenta eliminada (mock)" });
  },
};

// ─── Products API ─────────────────────────────────────────────────────────────

export const productsApi = {
  // GET /products
  // Returns: { products: Product[] }
  // TODO: reemplazar el cuerpo con apiFetch("/products")
  listAll(): Promise<{ products: Product[] }> {
    return Promise.resolve({ products: MOCK_PRODUCTS });
  },

  // GET /products/{id}
  // Returns: { product: Product }
  // TODO: reemplazar el cuerpo con apiFetch(`/products/${id}`)
  getById(id: string): Promise<{ product: Product }> {
    const product = MOCK_PRODUCTS.find((p) => p.productId === id) ?? MOCK_PRODUCTS[0];
    return Promise.resolve({ product });
  },

  // GET /users/{sellerId}/products
  // Returns: { products: Product[] }
  // TODO: reemplazar el cuerpo con apiFetch(`/users/${sellerId}/products`)
  listBySeller(sellerId: string): Promise<{ products: Product[] }> {
    const products = MOCK_PRODUCTS.filter((p) => p.sellerId === sellerId);
    return Promise.resolve({ products });
  },

  // POST /products  (requiere role === "seller")
  // Body:    CreateProductInput
  // Returns: { product: Product }
  // TODO: reemplazar el cuerpo con apiFetch("/products", { method: "POST", body: ... })
  create(data: CreateProductInput): Promise<{ product: Product }> {
    const product: Product = {
      productId: `prod-mock-${Date.now()}`,
      sellerId: MOCK_SELLER.userId,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return Promise.resolve({ product });
  },

  // PUT /products/{id}  (solo el dueño)
  // Body:    UpdateProductInput
  // Returns: { message: string }
  // TODO: reemplazar el cuerpo con apiFetch(`/products/${id}`, { method: "PUT", body: ... })
  update(_id: string, _data: UpdateProductInput): Promise<{ message: string }> {
    return Promise.resolve({ message: "Producto actualizado (mock)" });
  },

  // DELETE /products/{id}  (solo el dueño)
  // Returns: { message: string }
  // TODO: reemplazar el cuerpo con apiFetch(`/products/${id}`, { method: "DELETE" })
  delete(_id: string): Promise<{ message: string }> {
    return Promise.resolve({ message: "Producto eliminado (mock)" });
  },
};

// ─── Orders API ───────────────────────────────────────────────────────────────

export const ordersApi = {
  // GET /orders/seller/{sellerId}
  // Returns: { orders: Order[] }
  // TODO: reemplazar el cuerpo con apiFetch(`/orders/seller/${sellerId}`)
  listBySeller(_sellerId: string): Promise<{ orders: Order[] }> {
    return Promise.resolve({ orders: MOCK_SELLER_ORDERS });
  },

  // POST /orders
  // Body:    CreateOrderInput
  // Returns: { order: Order }
  // TODO: reemplazar el cuerpo con apiFetch("/orders", { method: "POST", body: ... })
  create(data: CreateOrderInput): Promise<{ order: Order }> {
    const firstItem = data.items[0];
    const product = MOCK_PRODUCTS.find((p) => p.productId === firstItem?.productId);
    const price = product?.price ?? 0;
    const order: Order = {
      orderId: `ord-mock-${Date.now()}`,
      userId: MOCK_BUYER.userId,
      items: data.items.map((item) => ({ ...item, price })),
      total: data.items.reduce((sum, item) => sum + item.quantity * price, 0),
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return Promise.resolve({ order });
  },

  // GET /orders/{id}
  // Returns: { order: Order }
  // TODO: reemplazar el cuerpo con apiFetch(`/orders/${id}`)
  getById(_id: string): Promise<{ order: Order }> {
    return Promise.resolve({ order: MOCK_BUYER_ORDERS[0] });
  },

  // GET /users/{userId}/orders
  // Returns: { orders: Order[] }
  // TODO: reemplazar el cuerpo con apiFetch(`/users/${userId}/orders`)
  listByUser(_userId: string): Promise<{ orders: Order[] }> {
    return Promise.resolve({ orders: MOCK_BUYER_ORDERS });
  },

  // POST /orders/{id}/cancel
  // Returns: { message: string }
  // TODO: reemplazar el cuerpo con apiFetch(`/orders/${id}/cancel`, { method: "POST" })
  cancel(_id: string): Promise<{ message: string }> {
    return Promise.resolve({ message: "Orden cancelada (mock)" });
  },
};
