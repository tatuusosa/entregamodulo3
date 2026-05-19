document.addEventListener("DOMContentLoaded", () => {
  const listaProductos = document.getElementById("listaProductos");
  const buscador = document.getElementById("buscador");
  const botonesCategoria = document.querySelectorAll(".categoria-btn");

  let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  let productos = [];             
  let productosPorCategoria = {};  

 
 
  fetch("../assets/data/productos.json")
    .then(res => res.json())
    .then(data => {
      productosPorCategoria = data;

    
      productos = Object.entries(data).flatMap(([categoria, arr]) =>
        arr.map(p => ({
          ...p,
          categoria // ej: "bebidas", "golosinas", "galletitas"
        }))
      );

  
      filtrarYMostrar();
    })
    .catch(err => {
      console.error("Error cargando productos.json:", err);
      listaProductos.innerHTML = "<p>Error al cargar los productos.</p>";
    });

  
  function renderProductos(productosMostrar) {
    listaProductos.innerHTML = "";

    if (!productosMostrar.length) {
      listaProductos.innerHTML = "<p>No se encontraron productos.</p>";
      return;
    }

    productosMostrar.forEach(p => {
      const card = document.createElement("div");
      card.classList.add("producto");

      card.innerHTML = `
        <img src="../assets/img/${p.imagen}" alt="${p.titulo}" />
        <h3>${p.titulo}</h3>
        <p class="descripcion">${p.descripcion}</p>
        <span class="precio">${p.precio}</span>
        <input
          type="number"
          min="1"
          value="1"
          class="cantidad-input"
          style="margin: 10px 0; width: 60px;"
        />
        <button class="btn-agregar">Agregar</button>
      `;

      listaProductos.appendChild(card);
    });
  }


  function filtrarYMostrar() {
    let resultado = [...productos];

 
    const btnActivo = document.querySelector(".categoria-btn.activo");
    const categoriaSeleccionada = btnActivo ? btnActivo.dataset.cat : "todos";

    if (categoriaSeleccionada !== "todos") {
      resultado = resultado.filter(p => p.categoria === categoriaSeleccionada);
    }

   
    const texto = buscador ? buscador.value.toLowerCase() : "";

    if (texto) {
      resultado = resultado.filter(p =>
        p.titulo.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto)
      );
    }

    renderProductos(resultado);
  }

 
  botonesCategoria.forEach(btn => {
    btn.addEventListener("click", () => {
      
      botonesCategoria.forEach(b => b.classList.remove("activo"));
      
      btn.classList.add("activo");

      
      filtrarYMostrar();
    });
  });

 
  if (buscador) {
    buscador.addEventListener("input", () => {
      filtrarYMostrar();
    });
  }

 
  listaProductos.addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-agregar")) {
      const card = e.target.closest(".producto");
      const titulo = card.querySelector("h3").textContent;
      const descripcion = card.querySelector(".descripcion").textContent;
      const precio = parseFloat(card.querySelector(".precio").textContent);
      const imagen = card.querySelector("img").getAttribute("src");
      const cantidad = parseInt(card.querySelector(".cantidad-input").value) || 1;

      const existente = carrito.find(p => p.titulo === titulo);
      if (existente) {
        existente.cantidad += cantidad;
      } else {
        carrito.push({ titulo, descripcion, precio, imagen, cantidad });
      }

      localStorage.setItem("carrito", JSON.stringify(carrito));
      mostrarMensajeAgregado();
      actualizarContadorCarrito();
    }
  });

 
  function actualizarContadorCarrito() {
    const contador = document.getElementById("carritoCantidad");
    if (!contador) return;
    const total = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    contador.textContent = `(${total})`;
  }

 
  function mostrarMensajeAgregado() {
    const mensaje = document.getElementById("mensajeAgregado");
    if (!mensaje) return;
    mensaje.style.display = "block";
    setTimeout(() => (mensaje.style.display = "none"), 1500);
  }

  actualizarContadorCarrito();
});
