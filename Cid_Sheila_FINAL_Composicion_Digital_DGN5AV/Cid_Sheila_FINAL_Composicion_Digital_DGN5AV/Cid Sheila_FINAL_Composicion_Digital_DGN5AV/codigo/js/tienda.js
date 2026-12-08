(() => {
  const products = [
    { id: 'cartera-mar', name: 'Cartera Mar', price: 25000, image: 'img/productos/cartera-mar.jpg', description: 'Cartera tejida a mano, con detalles de crochet y terminaciones únicas. Cada pieza puede tener pequeñas variaciones propias del trabajo artesanal.' },
    { id: 'amigurumi-bunny', name: 'Amigurumi Bunny', price: 20000, image: 'img/productos/amigurumi-bunny.jpg', description: 'Conejito tejido a mano con ropa de crochet y detalles bordados. Un muñeco artesanal para regalar o coleccionar.' },
    { id: 'pilusos-rayados', name: 'Pilusos Rayados', price: 18000, image: 'img/productos/pilusos-rayados.jpg', description: 'Set de pilusos tejidos con combinaciones de rayas y colores. Cada modelo está hecho a mano.' },
    { id: 'amigurumi-bee', name: 'Amigurumi Bee', price: 15000, image: 'img/productos/amigurumi-bee.jpg', description: 'Abejita tejida a mano con cuerpo a rayas, alas y detalles bordados. Un amigurumi artesanal de Titi Crochet.' }
  ];
  const ordersKey = 'feriaRawsonOrders';
  const formatPrice = (value) => '$ ' + Number(value).toLocaleString('es-AR');
  const getProduct = (id) => products.find((product) => product.id === id);
  const readOrders = () => { try { return JSON.parse(localStorage.getItem(ordersKey)) || []; } catch { return []; } };
  const writeOrders = (orders) => localStorage.setItem(ordersKey, JSON.stringify(orders));
  const cart = () => window.feriaCart.read();
  const putCart = (items) => window.feriaCart.write(items);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;' }[char]));
  const itemCount = (items) => items.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = (items) => items.reduce((sum, item) => sum + (getProduct(item.id)?.price || 0) * item.qty, 0);
  const addToCart = (id, qty = 1) => {
    const items = cart();
    const existing = items.find((item) => item.id === id);
    if (existing) existing.qty += qty;
    else items.push({ id, qty });
    putCart(items);
  };

  function renderCatalog() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    grid.innerHTML = products.map((product) => `
      <div class="col"><article class="card shop-card">
        <a href="producto.html?id=${product.id}" aria-label="Ver ${escapeHtml(product.name)}"><img class="product-photo" src="${product.image}" alt="${escapeHtml(product.name)}, tejido artesanal de Titi Crochet"></a>
        <div class="card-body"><h2 class="card-title">${escapeHtml(product.name)}</h2><p class="product-price">${formatPrice(product.price)}</p>
          <div class="d-grid gap-2"><a class="btn btn-feria-outline btn-sm" href="producto.html?id=${product.id}">Ver producto</a><button class="btn btn-feria btn-sm" data-add="${product.id}">Agregar al carrito</button></div>
        </div></article></div>`).join('');
    grid.addEventListener('click', (event) => {
      const button = event.target.closest('[data-add]');
      if (!button) return;
      addToCart(button.dataset.add);
      button.textContent = 'Agregado ✓';
      setTimeout(() => { button.textContent = 'Agregar al carrito'; }, 1200);
    });
  }

  function renderProduct() {
    const root = document.getElementById('product-detail-root');
    if (!root) return;
    const product = getProduct(new URLSearchParams(location.search).get('id')) || products[0];
    document.title = `${product.name} | Feria Itinerante Rawson`;
    document.getElementById('product-breadcrumb').textContent = product.name;
    root.innerHTML = `<article class="product-detail row g-4 g-lg-5 align-items-center mx-auto">
      <div class="col-12 col-md-6"><img class="product-detail-photo" src="${product.image}" alt="${escapeHtml(product.name)} elaborado por Titi Crochet"></div>
      <div class="col-12 col-md-6"><p class="text-uppercase small fw-bold text-secondary mb-2">Titi Crochet · Hecho a mano</p><h1>${escapeHtml(product.name)}</h1><p class="product-price fs-4">${formatPrice(product.price)}</p><p class="product-meta">${escapeHtml(product.description)}</p>
        <div class="info-box mb-4"><strong>Retiro:</strong> en el stand de la feria.<br><strong>Emprendimiento:</strong> Titi Crochet.</div>
        <label class="form-label fw-bold" for="product-qty">Cantidad</label><input id="product-qty" class="form-control qty-input mb-3" type="number" min="1" max="20" value="1"><div class="d-flex flex-wrap gap-2"><button id="add-product" class="btn btn-feria">Agregar al carrito</button><a href="tienda.html" class="btn btn-feria-outline">Volver a la tienda</a></div>
      </div></article>`;
    document.getElementById('add-product').addEventListener('click', (event) => {
      const qty = Math.max(1, Math.min(20, Number(document.getElementById('product-qty').value) || 1));
      addToCart(product.id, qty);
      event.currentTarget.textContent = 'Agregado al carrito ✓';
    });
  }

  function renderCart() {
    const root = document.getElementById('cart-root');
    if (!root) return;
    const items = cart().filter((item) => getProduct(item.id));
    if (!items.length) {
      root.innerHTML = `<div class="empty-state"><h2 class="shop-heading fs-2">Tu carrito está vacío</h2><p>Explorá los productos de Titi Crochet y encontrá algo hecho para vos.</p><a class="btn btn-feria" href="tienda.html">Ir a la tienda</a></div>`;
      return;
    }
    const rows = items.map((item) => { const p = getProduct(item.id); return `<div class="cart-row"><img src="${p.image}" alt="${escapeHtml(p.name)}"><div><h3>${escapeHtml(p.name)}</h3><p class="mb-2">${formatPrice(p.price)} c/u</p><div class="cart-quantity"><button type="button" aria-label="Restar una unidad" data-qty="-1" data-id="${p.id}">−</button><span>${item.qty}</span><button type="button" aria-label="Sumar una unidad" data-qty="1" data-id="${p.id}">+</button><button type="button" class="btn btn-sm btn-link text-danger ms-2" data-remove="${p.id}">Quitar</button></div></div><strong class="cart-line-price">${formatPrice(p.price * item.qty)}</strong></div>`; }).join('');
    root.innerHTML = `<div class="row g-4"><div class="col-lg-8"><div class="summary-card">${rows}</div></div><div class="col-lg-4"><aside class="summary-card"><h2 class="h4 text-start">Resumen</h2><div class="summary-line"><span>Productos (${itemCount(items)})</span><strong>${formatPrice(cartTotal(items))}</strong></div><div class="summary-line"><span>Entrega</span><span>Retiro en stand · Gratis</span></div><div class="summary-line total"><span>Total</span><span>${formatPrice(cartTotal(items))}</span></div><a class="btn btn-feria w-100 mt-3" href="checkout.html">Iniciar compra</a><a class="btn btn-feria-outline w-100 mt-2" href="tienda.html">Seguir comprando</a></aside></div></div>`;
    root.addEventListener('click', (event) => {
      const qtyButton = event.target.closest('[data-qty]');
      const removeButton = event.target.closest('[data-remove]');
      if (qtyButton) {
        const current = cart();
        const line = current.find((item) => item.id === qtyButton.dataset.id);
        if (line) line.qty += Number(qtyButton.dataset.qty);
        putCart(current.filter((item) => item.qty > 0)); renderCart();
      } else if (removeButton) {
        putCart(cart().filter((item) => item.id !== removeButton.dataset.remove)); renderCart();
      }
    }, { once: true });
  }

  function renderCheckout() {
    const root = document.getElementById('checkout-root');
    const form = document.getElementById('checkout-form');
    if (!root || !form) return;

    const items = cart().filter((item) => getProduct(item.id));
    if (!items.length) {
      root.innerHTML = `
        <div class="empty-state">
          <h2 class="shop-heading fs-2">No hay productos para comprar</h2>
          <a class="btn btn-feria" href="tienda.html">Ir a la tienda</a>
        </div>`;
      return;
    }

    const summary = items.map((item) => {
      const product = getProduct(item.id);
      return `
        <div class="summary-line">
          <span>${escapeHtml(product.name)} × ${item.qty}</span>
          <strong>${formatPrice(product.price * item.qty)}</strong>
        </div>`;
    }).join('');
    document.getElementById('checkout-summary').innerHTML = summary;
    document.getElementById('checkout-total').textContent = formatPrice(cartTotal(items));

    const cardFields = document.getElementById('datos-tarjeta');
    const paymentOptions = Array.from(form.querySelectorAll('input[name="pago"]'));
    const modal = document.getElementById('modal-datos');
    let fieldToFocus = null;
    let pendingOrder = null;

    function selectedPayment() {
      return form.querySelector('input[name="pago"]:checked');
    }

    function updateCardFields() {
      const method = selectedPayment()?.value;
      const payingByCard = method === 'Visa' || method === 'Mastercard';
      cardFields.hidden = !payingByCard;
      cardFields.disabled = !payingByCard;
    }

    function showDataWarning(message, field) {
      fieldToFocus = field;
      document.getElementById('aviso-datos').textContent = message;
      modal.showModal();
    }

    paymentOptions.forEach((option) => option.addEventListener('change', updateCardFields));
    document.getElementById('cerrar-aviso').addEventListener('click', () => modal.close());
    modal.addEventListener('close', () => {
      if (fieldToFocus) fieldToFocus.focus();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      updateCardFields();

      const method = selectedPayment();
      if (!method) {
        showDataWarning('Seleccioná un medio de pago para continuar.', form.querySelector('input[name="pago"]'));
        return;
      }

      const incomplete = Array.from(form.elements).find((field) =>
        field.required && field.willValidate && !field.value.trim()
      );
      const invalid = Array.from(form.elements).find((field) =>
        field.willValidate && !field.disabled && !field.validity.valid
      );
      if (incomplete || invalid) {
        const field = incomplete || invalid;
        const label = field.labels?.[0]?.textContent.trim() || 'los datos';
        const message = incomplete
          ? `Falta completar el campo ${label}. Completalo para continuar.`
          : `Revisá el campo ${label} para continuar.`;
        showDataWarning(message, field);
        return;
      }

      const paysByCard = method.value === 'Visa' || method.value === 'Mastercard';
      const cardNumber = paysByCard ? form.elements.tarjeta.value.replace(/\s/g, '') : '';
      if (paysByCard && !/^[0-9]{13,19}$/.test(cardNumber)) {
        showDataWarning('Revisá el número de tarjeta. Debe contener entre 13 y 19 dígitos.', form.elements.tarjeta);
        return;
      }

      pendingOrder = {
        customer: {
          name: form.elements.nombre.value.trim(),
          surname: form.elements.apellido.value.trim(),
          email: form.elements.email.value.trim(),
          dni: form.elements.dni.value.trim()
        },
        payment: method.value,
        paymentDetails: paysByCard ? {
          holder: form.elements.titular.value.trim(),
          lastFour: cardNumber.slice(-4),
          expiration: form.elements.vencimiento.value
        } : null
      };

      document.getElementById('resumen-nombre').textContent = `${pendingOrder.customer.name} ${pendingOrder.customer.surname}`;
      document.getElementById('resumen-email').textContent = pendingOrder.customer.email;
      document.getElementById('resumen-dni').textContent = pendingOrder.customer.dni;
      document.getElementById('resumen-metodo').textContent = pendingOrder.payment;
      document.getElementById('resumen-total').textContent = formatPrice(cartTotal(items));

      const cardSummary = document.getElementById('resumen-tarjeta');
      if (pendingOrder.paymentDetails) {
        cardSummary.hidden = false;
        document.getElementById('resumen-terminacion').textContent = pendingOrder.paymentDetails.lastFour;
        document.getElementById('resumen-vencimiento').textContent = pendingOrder.paymentDetails.expiration;
        document.getElementById('resumen-titular').textContent = pendingOrder.paymentDetails.holder;
      } else {
        cardSummary.hidden = true;
      }

      form.hidden = true;
      document.getElementById('resumen-pago').hidden = false;
      document.getElementById('confirmar-pago').focus();
    });

    document.getElementById('editar-datos').addEventListener('click', () => {
      document.getElementById('resumen-pago').hidden = true;
      form.hidden = false;
      (selectedPayment() || form.elements.nombre).focus();
    });

    document.getElementById('confirmar-pago').addEventListener('click', () => {
      if (!pendingOrder) return;
      const order = {
        ...pendingOrder,
        id: String(Math.floor(100000 + Math.random() * 900000)),
        createdAt: new Date().toISOString(),
        delivery: 'Retiro en stand',
        items: items.map((item) => ({
          ...item,
          name: getProduct(item.id).name,
          price: getProduct(item.id).price,
          image: getProduct(item.id).image
        })),
        total: cartTotal(items),
        status: 'Registrado'
      };
      const orders = readOrders();
      orders.unshift(order);
      writeOrders(orders);
      putCart([]);
      location.href = `confirmacion.html?pedido=${order.id}`;
    });
  }

  function renderConfirmation() {
    const root = document.getElementById('confirmation-root');
    if (!root) return;
    const orderId = new URLSearchParams(location.search).get('pedido');
    const order = readOrders().find((entry) => entry.id === orderId) || readOrders()[0];
    if (!order) {
      root.innerHTML = `<div class="empty-state"><h1 class="shop-heading fs-2">Todavía no hay una compra</h1><a class="btn btn-feria" href="tienda.html">Visitar la tienda</a></div>`;
      return;
    }
    const rows = order.items.map((item) => `
      <div class="order-item">
        <span>${escapeHtml(item.name)} × ${item.qty}</span>
        <strong>${formatPrice(item.price * item.qty)}</strong>
      </div>`).join('');
    const customer = order.customer || {};
    const paymentDetails = order.paymentDetails;
    const buyerName = [customer.name, customer.surname].filter(Boolean).join(' ');
    const cardSummary = paymentDetails ? `
      <div class="summary-line"><span>Tarjeta terminada en</span><span>${escapeHtml(paymentDetails.lastFour)}</span></div>
      <div class="summary-line"><span>Titular</span><span>${escapeHtml(paymentDetails.holder)}</span></div>
      <div class="summary-line"><span>Vencimiento</span><span>${escapeHtml(paymentDetails.expiration)}</span></div>` : '';

    root.innerHTML = `
      <section class="order-success">
        <div class="success-check" aria-hidden="true">✓</div>
        <h1 class="shop-heading">¡Gracias por tu compra!</h1>
        <p>Tu pedido fue registrado correctamente.</p>
        <div class="summary-card text-start mt-4">
          <h2 class="h5">Datos de tu pedido</h2>
          <div class="summary-line"><span>Pedido</span><strong>#${order.id}</strong></div>
          <div class="summary-line"><span>Emprendimiento</span><span>Titi Crochet</span></div>
          <div class="summary-line"><span>Nombre y apellido</span><span>${escapeHtml(buyerName)}</span></div>
          <div class="summary-line"><span>Correo electrónico</span><span>${escapeHtml(customer.email || '')}</span></div>
          <div class="summary-line"><span>DNI</span><span>${escapeHtml(customer.dni || '')}</span></div>
          <div class="summary-line"><span>Medio de pago</span><span>${escapeHtml(order.payment)}</span></div>
          ${cardSummary}
          ${rows}
          <div class="summary-line total"><span>Total</span><span>${formatPrice(order.total)}</span></div>
          <div class="summary-line"><span>Forma de entrega</span><span>${escapeHtml(order.delivery)}</span></div>
        </div>
        <div class="d-flex justify-content-center flex-wrap gap-2 mt-4">
          <a class="btn btn-feria" href="compras.html">Ver mis compras</a>
          <a class="btn btn-feria-outline" href="tienda.html">Volver a la tienda</a>
        </div>
      </section>`;
  }

  function renderPurchases() {
    const root = document.getElementById('purchases-root');
    if (!root) return;
    const orders = readOrders();
    if (!orders.length) {
      root.innerHTML = `<div class="empty-state"><h2 class="shop-heading fs-2">Todavía no hiciste compras</h2><p>Cuando completes un pedido, lo vas a encontrar acá.</p><a class="btn btn-feria" href="tienda.html">Explorar productos</a></div>`;
      return;
    }
    root.innerHTML = `<div class="row g-3">${orders.map((order) => `<div class="col-12"><article class="history-card"><div class="d-flex justify-content-between flex-wrap gap-2 align-items-center mb-3"><div><h2 class="h5 mb-1">Pedido #${order.id}</h2><p class="small text-secondary mb-0">Titi Crochet · ${new Date(order.createdAt).toLocaleDateString('es-AR')}</p></div><span class="badge text-bg-success">${escapeHtml(order.status)}</span></div><div class="d-flex flex-wrap gap-2 mb-3">${order.items.map((item) => `<img class="history-product" src="${item.image}" alt="${escapeHtml(item.name)}">`).join('')}</div><div class="order-item"><span>${order.items.map((item) => `${escapeHtml(item.name)} × ${item.qty}`).join(', ')}</span><strong>${formatPrice(order.total)}</strong></div><div class="d-flex justify-content-between flex-wrap gap-2 mt-2 small"><span>Pago: ${escapeHtml(order.payment)}</span><span>Entrega: ${escapeHtml(order.delivery)}</span></div></article></div>`).join('')}</div>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderCatalog(); renderProduct(); renderCart(); renderCheckout(); renderConfirmation(); renderPurchases();
  });
})();
