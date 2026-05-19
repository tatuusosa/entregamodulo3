document.addEventListener("DOMContentLoaded", () => {
  const contenedor = document.getElementById("contenedorCarrito");
  const totalCarrito = document.getElementById("totalCarrito");
  const btnVaciar = document.getElementById("vaciarCarrito");
  const btnDescargar = document.getElementById("descargarPDF");
  const btnComprar = document.getElementById("comprarCarrito");

  let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

  function renderCarrito() {
    contenedor.innerHTML = "";

    if (carrito.length === 0) {
      contenedor.innerHTML = "<p style='text-align:center; width:100%'>El carrito está vacío</p>";
      totalCarrito.textContent = "";
      guardarCarrito();
      return;
    }

    carrito.forEach((producto, index) => {
      const item = document.createElement("div");
      item.classList.add("producto");

      item.innerHTML = `
        <img src="${producto.imagen}" alt="${producto.titulo}">
        <h3>${producto.titulo}</h3>
        <p class="descripcion">${producto.descripcion}</p>
        <span class="precio">$${producto.precio}</span>

        <div style="margin: 10px 0;">
          <button class="btn-restar" data-index="${index}">-</button>
          <span style="margin: 0 10px;"><strong>${producto.cantidad}</strong></span>
          <button class="btn-sumar" data-index="${index}">+</button>
        </div>

        <button class="btn-eliminar" data-index="${index}" 
        style="margin-top: 10px; background: var(--color-acento); color: white; border: none; padding: 8px 12px; border-radius: 6px;">
        Eliminar</button>
      `;

      contenedor.appendChild(item);
    });

    calcularTotal();
    guardarCarrito();
  }

  function calcularTotal() {
    const total = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);
    totalCarrito.textContent = `Total: $${total.toFixed(2)}`;
  }

  function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));

    const contador = document.getElementById("carritoCantidad");
    const totalItems = carrito.reduce((sum, p) => sum + p.cantidad, 0);

    if (contador) {
      contador.textContent = `(${totalItems})`;
    }
  }

  contenedor.addEventListener("click", (e) => {
    const index = e.target.dataset.index;

    if (index === undefined) return;

    if (e.target.classList.contains("btn-sumar")) {
      carrito[index].cantidad += 1;
    }

    if (e.target.classList.contains("btn-restar")) {
      carrito[index].cantidad -= 1;

      if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
      }
    }

    if (e.target.classList.contains("btn-eliminar")) {
      carrito.splice(index, 1);
    }

    renderCarrito();
  });

  btnVaciar.addEventListener("click", () => {
    if (confirm("¿Seguro que querés vaciar el carrito?")) {
      carrito = [];
      localStorage.removeItem("carrito");
      renderCarrito();
    }
  });

  if (btnComprar) {
    btnComprar.addEventListener("click", async () => {
      if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
      }

      const usuario = JSON.parse(sessionStorage.getItem("usuario"));

      if (!usuario) {
        alert("Tenés que iniciar sesión para comprar.");
        window.location.href = "./login.html";
        return;
      }

      const total = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);

      const orden = {
        usuario: {
          nombre: usuario.nombre,
          email: usuario.email
        },
        productos: carrito,
        total: total
      };

      try {
        const respuesta = await fetch("http://127.0.0.1:3000/ordenes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(orden)
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
          alert(data.mensaje || "Error al generar la orden.");
          return;
        }

        alert("Compra realizada correctamente. Orden número: " + data.orden.id);

        carrito = [];
        localStorage.removeItem("carrito");
        renderCarrito();

      } catch (error) {
        console.error("Error al conectar con el servidor:", error);
        alert("No se pudo conectar con el servidor. Verificá que el back-end esté funcionando.");
      }
    });
  } else {
    console.error("No se encontró el botón comprarCarrito en carrito.html");
  }

  btnDescargar.addEventListener("click", () => {
    if (carrito.length === 0) {
      alert("El carrito está vacío. No se puede generar la boleta.");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ compress: true });

    const usuario = JSON.parse(sessionStorage.getItem("usuario"));
    const nombreCliente = usuario?.nombre || "_________";
    const fecha = new Date().toLocaleString();
    const total = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);

    const logo = new Image();
    logo.src = "../assets/img/logoL.jpeg";

    logo.onload = () => {
      doc.addImage(logo, "JPEG", 160, 10, 30, 30);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Distribuidora Luna", 20, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(13);
      doc.text("Boleta de Compra", 20, 30);
      doc.text(`Cliente: ${nombreCliente}`, 20, 38);
      doc.text(`Emitido: ${fecha}`, 20, 46);
      doc.line(20, 50, 190, 50);

      let y = 60;

      carrito.forEach((p, i) => {
        const subtotal = p.precio * p.cantidad;

        doc.text(`${i + 1}. ${p.titulo}`, 20, y);
        doc.text(`Cant: ${p.cantidad} x $${p.precio}`, 120, y);
        doc.text(`= $${subtotal.toFixed(2)}`, 170, y, { align: "right" });
        y += 10;
      });

      doc.line(20, y, 190, y);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(`TOTAL: $${total.toFixed(2)}`, 170, y + 10, { align: "right" });

      doc.save("boleta-distribuidora-luna.pdf");
    };

    logo.onerror = () => {
      alert("No se pudo cargar el logo para generar la boleta.");
    };
  });

  renderCarrito();
});