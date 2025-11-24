// lib/cartApi.ts
export async function createCartItem(data: {
  userId: string;
  ticketId: string;
  ticketTitle: string;
  quantity: number;
  ticketPrice: number;
}) {
  const res = await fetch(`/api/cart/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function listCartByUser(userId: string) {
  const res = await fetch(`/api/cart/list/user/${userId}`);
  return res.json();
}

export async function updateCartItem(id: string, quantity: number) {
  const res = await fetch(`/api/cart/update/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });
  return res.json();
}

export async function deleteCartItem(id: string) {
  const res = await fetch(`/api/cart/delete/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function clearUserCart(userId: string) {
  const res = await fetch(`/api/cart/delete/user/${userId}`, {
    method: "DELETE",
  });
  return res.json();
}