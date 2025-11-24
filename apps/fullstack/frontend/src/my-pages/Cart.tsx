"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "../hooks/useAuth"
import { listCartByUser, updateCartItem, deleteCartItem, clearUserCart } from "../../lib/cartApi"

export const Cart = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Carregar itens do carrinho do usuário
  const loadCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await listCartByUser(user.id);
      if (res.success) setItems(res.data || []);
      else setItems([]);
    } catch (err) {
      console.error("Erro ao listar carrinho:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, [user]);

  const getSubtotal = () =>
    items.reduce((total, item) => total + (item.ticketPrice || 0) * (item.quantity || 0), 0);

  const getTax = () => getSubtotal() * 0.25; // 25% tax
  const getTotal = () => getSubtotal() + getTax();

  const handleProceedToPayment = () => router.push("/payment");

  const formatBRL = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  if (loading) return <div className="cart-page"><div className="cart-container"><h1>Carrinho</h1><p>Carregando...</p></div></div>;
  if (!items.length) return (
    <div className="cart-page">
      <div className="cart-container">
        <h1>Carrinho</h1>
        <div className="empty-cart">
          <p>Seu carrinho está vazio</p>
          <button onClick={() => router.push("/")} className="continue-shopping-btn">Continuar comprando</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-content" style={{ marginTop: '1rem' }}>
          <div className="cart-items-section">
            <div className="ticket-types">
              {items.map((item, index) => (
                <div key={`${item.id}-${index}`} className="ticket-type-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="cart-item-thumb">
                      <img src={"/concert-stage-lights.png"} alt={item.ticketTitle} />
                    </div>
                    <div className="ticket-info">
                      <h3>{item.ticketTitle}</h3>
                      <p>R$ {item.ticketPrice?.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="quantity-controls" style={{ gap: '.5rem' }}>
                    <span>Qtd:</span>
                    <button onClick={async () => {
                      try {
                        if (item.quantity > 1) {
                          await updateCartItem(item.id, item.quantity - 1);
                          setItems(prev => prev.map(it => it.id === item.id ? { ...it, quantity: it.quantity - 1 } : it));
                        }
                      } catch (err) { console.error("Erro ao diminuir quantidade:", err); }
                    }}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={async () => {
                      try {
                        await updateCartItem(item.id, item.quantity + 1);
                        setItems(prev => prev.map(it => it.id === item.id ? { ...it, quantity: it.quantity + 1 } : it));
                      } catch (err) { console.error("Erro ao aumentar quantidade:", err); }
                    }}>+</button>
                    <button onClick={async () => {
                      try {
                        await deleteCartItem(item.id);
                        setItems(prev => prev.filter(it => it.id !== item.id));
                      } catch (err) { console.error("Erro ao remover item:", err); }
                    }} style={{ marginLeft: 8, color: 'red' }}>Remover</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cart-summary-section">
            <div className="cart-summary">
              <h2>Resumo</h2>
              <div className="cart-totals">
                <div className="cart-line"><span>Subtotal</span><span>{formatBRL(getSubtotal())}</span></div>
                <div className="cart-line"><span>Taxas</span><span>{formatBRL(getTax())}</span></div>
                <div className="cart-line total"><span>Total</span><span>{formatBRL(getTotal())}</span></div>
              </div>
              <button className="proceed-payment-btn" onClick={handleProceedToPayment}>Seguir para o pagamento</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}