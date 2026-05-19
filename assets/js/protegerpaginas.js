document.addEventListener("DOMContentLoaded", () => {
  const usuario = JSON.parse(sessionStorage.getItem("usuario"));

  if (!usuario) {
    alert(" Tenés que iniciar sesión para acceder a esta página.");
   

    window.location.href = "../pages/login.html";
  }
});
