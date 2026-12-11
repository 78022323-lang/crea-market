
import { useState, useEffect } from "react";
import "./App.css";

const obrasIniciales = [
  {
    id: 1,
    titulo: "Luz de los Andes",
    artista: "Valentina Quispe",
    categoria: "Pintura",
    precio: 85,
    cantidad: 5,
    imagen:
      "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 2,
    titulo: "Formas en movimiento",
    artista: "Mateo Vargas",
    categoria: "Digital",
    precio: 120,
    cantidad: 5,
    imagen:
      "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 3,
    titulo: "Naturaleza abstracta",
    artista: "Lucía Herrera",
    categoria: "Pintura",
    precio: 95,
    cantidad: 5,
    imagen:
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 4,
    titulo: "El universo interior",
    artista: "Diego Salas",
    categoria: "Fotografía",
    precio: 65,
    cantidad: 5,
    imagen:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 5,
    titulo: "Sueños en color",
    artista: "Camila Rojas",
    categoria: "Digital",
    precio: 110,
    cantidad: 5,
    imagen:
      "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 6,
    titulo: "Texturas del alma",
    artista: "Andrés Flores",
    categoria: "Fotografía",
    precio: 75,
    cantidad: 5,
    imagen:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=85",
  },
];




function App() {

  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [carrito, setCarrito] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [obras, setObras] = useState(obrasIniciales);
  const [archivoImagen, setArchivoImagen] = useState(null);
  const [artistaSeleccionado, setArtistaSeleccionado] = useState(null);
  const [mostrarEdicionPerfil, setMostrarEdicionPerfil] = useState(false);
  const [perfilesArtistas, setPerfilesArtistas] = useState({});
  const [mostrarRegistro, setMostrarRegistro] = useState(false);
  const [categorias, setCategorias] = useState(["Todas"]);
  const [cargandoObras, setCargandoObras] = useState(true);
  const [errorObras, setErrorObras] = useState("");

  // HU02 - Inicio de sesión
  const [mostrarLogin, setMostrarLogin] = useState(false);

  const [credencialesLogin, setCredencialesLogin] = useState({
    correo: "",
    password: "",
  });



  const [errorLogin, setErrorLogin] = useState("");
  const [mensajeLogin, setMensajeLogin] = useState("");

  const [usuarioActivo, setUsuarioActivo] = useState(() => {
    const usuarioGuardado = localStorage.getItem("usuarioActivo");
    return usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  });



  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    password: "",
    confirmarPassword: "",
    tipoUsuario: "ARTISTA",
  });


  const [mensajeRegistro, setMensajeRegistro] = useState("");
  const [errorRegistro, setErrorRegistro] = useState("");

  const [perfilEdicion, setPerfilEdicion] = useState({
    biografia: "",
    especialidad: "",
    foto: "",
  });


  // REGISTRAR USUARIO EN SQL SERVER
  const registrarUsuario = async (e) => {
    e.preventDefault();

    setErrorRegistro("");
    setMensajeRegistro("");

    if (
      !nuevoUsuario.nombre.trim() ||
      !nuevoUsuario.apellido.trim() ||
      !nuevoUsuario.correo.trim() ||
      !nuevoUsuario.password ||
      !nuevoUsuario.confirmarPassword
    ) {
      setErrorRegistro("Completa todos los campos obligatorios.");
      return;
    }

    if (nuevoUsuario.password !== nuevoUsuario.confirmarPassword) {
      setErrorRegistro("Las contraseñas no coinciden.");
      return;
    }

    try {
      const respuesta = await fetch("http://localhost:3000/registro", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoUsuario),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "No se pudo registrar.");
      }

      setMensajeRegistro(resultado.mensaje);

      setNuevoUsuario({
        nombre: "",
        apellido: "",
        correo: "",
        password: "",
        confirmarPassword: "",
        tipoUsuario: "ARTISTA",
      });

    } catch (error) {
      setErrorRegistro(error.message);
    }
  };


  // INICIAR SESIÓN DESDE SQL SERVER
  const iniciarSesion = async (e) => {
    e.preventDefault();

    setErrorLogin("");
    setMensajeLogin("");

    try {
      const respuesta = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credencialesLogin),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "No se pudo iniciar sesión.");
      }

      localStorage.setItem("usuarioActivo", JSON.stringify(resultado.usuario));
      setUsuarioActivo(resultado.usuario);

      setMostrarLogin(false);

      setMensajeLogin(
        `¡Bienvenido/a, ${resultado.usuario.nombre}!`
      );

      setCredencialesLogin({
        correo: "",
        password: "",
      });

    } catch (error) {
      setErrorLogin(error.message);
    }
  };



  // CERRAR SESIÓN
  const cerrarSesion = () => {
    localStorage.removeItem("usuarioActivo");

    setUsuarioActivo(null);
    setMensajeLogin("");
    setErrorLogin("");
    setMostrarLogin(false);
    setMostrarRegistro(false);

    setCredencialesLogin({
      correo: "",
      password: "",
    });
  };


  const obrasFiltradas = obras.filter((obra) => {
    const coincideCategoria =
      categoriaActiva === "Todas" || obra.categoria === categoriaActiva;

    const coincideBusqueda =
      obra.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      obra.artista.toLowerCase().includes(busqueda.toLowerCase());

    return coincideCategoria && coincideBusqueda;
  });

  const agregarCarrito = (obra) => {
    if (obra.cantidad !== undefined && obra.cantidad <= 0) {
      alert("Esta obra ya no tiene unidades disponibles.");
      return;
    }

    const unidadesEnCarrito = carrito.filter(
      (item) => item.id === obra.id
    ).length;

    if (
      obra.cantidad !== undefined &&
      unidadesEnCarrito >= obra.cantidad
    ) {
      alert("Has alcanzado el máximo de unidades disponibles de esta obra.");
      return;
    }

    setCarrito((actual) => [...actual, obra]);
  };

  const quitarCarrito = (id) => {
    setCarrito((actual) => {
      const indice = actual.findIndex((obra) => obra.id === id);

      if (indice === -1) return actual;

      return actual.filter((_, i) => i !== indice);
    });
  };

  // FAVORITOS
  const alternarFavorito = (id) => {
    setFavoritos((actual) =>
      actual.includes(id)
        ? actual.filter((favorito) => favorito !== id)
        : [...actual, id]
    );
  };

  // AGRUPAR CARRITO
  const carritoAgrupado = carrito.reduce((grupos, obra) => {
    const existente = grupos.find((item) => item.id === obra.id);

    if (existente) {
      existente.cantidadCarrito += 1;
    } else {
      grupos.push({
        ...obra,
        cantidadCarrito: 1,
      });
    }

    return grupos;
  }, []);

  // TOTAL DEL CARRITO
  const total = carritoAgrupado.reduce(
    (suma, obra) => suma + obra.precio * obra.cantidadCarrito,
    0
  );

  // FORMULARIO DE PUBLICACIÓN
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [nuevaObra, setNuevaObra] = useState({
    titulo: "",
    artista: "",
    categoria: "Pintura",
    precio: "",
    imagen: "",
    descripcion: "",
    licencia: "Uso personal",
    cantidad: "",
  });


  // PUBLICAR OBRA EN SQL SERVER
  const publicarObra = async (e) => {
    e.preventDefault();

    try {
      const datosObra = {
        titulo: nuevaObra.titulo.trim(),
        descripcion: nuevaObra.descripcion || "",
        categoria: nuevaObra.categoria,
        precio: Number(nuevaObra.precio),
        cantidad: Number(nuevaObra.cantidad),
        // imagen: nuevaObra.imagen || null,
        imagen: "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=85",
        licencia: nuevaObra.licencia
      };

      // Enviar la publicación al backend
      const respuesta = await fetch("http://localhost:3000/obras", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datosObra)
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "No se pudo publicar la obra.");
      }

      // Consultar nuevamente las obras desde SQL Server
      const respuestaObras = await fetch("http://localhost:3000/obras");

      if (!respuestaObras.ok) {
        throw new Error("La obra se guardó, pero no se pudo actualizar el catálogo.");
      }

      const obrasBD = await respuestaObras.json();

      // Adaptar los campos de SQL Server al formato de React

      const obrasActualizadas = obrasBD.map((obra) => ({
        id: obra.IdObra,
        titulo: obra.Titulo,
        artista: obra.Artista,
        categoria: obra.Categoria,
        precio: Number(obra.Precio),
        imagen: obra.Imagen || "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=85",
        descripcion: obra.Descripcion || "",
        cantidad: Number(obra.Cantidad),
        licencia: obra.Licencia || "Sin licencia",
        descripcionLicencia: obra.DescripcionLicencia || "",
        condicionesUso: obra.CondicionesUso || "",
        precioLicencia: Number(obra.PrecioLicencia ?? 0)
      }));


      setObras(obrasActualizadas);

      setNuevaObra({
        titulo: "",
        artista: "",
        categoria: "Pintura",
        precio: "",
        imagen: "",
        descripcion: "",
        licencia: "Uso personal",
        cantidad: ""
      });

      setCategoriaActiva("Todas");
      setBusqueda("");
      setMostrarFormulario(false);

      alert("¡Obra y licencia guardadas correctamente en SQL Server!");

    } catch (error) {
      console.error("Error al publicar:", error);
      alert(error.message);
    }
  };


  // FINALIZAR COMPRA
  const finalizarCompra = () => {
    if (carrito.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    // Verificar stock antes de comprar
    const stockInsuficiente = carritoAgrupado.some((itemCarrito) => {
      const obraOriginal = obras.find(
        (obra) => obra.id === itemCarrito.id
      );

      return (
        !obraOriginal ||
        obraOriginal.cantidad < itemCarrito.cantidadCarrito
      );
    });

    if (stockInsuficiente) {
      alert("No hay suficiente stock para completar la compra.");
      return;
    }

    // DESCONTAR STOCK
    setObras((actuales) =>
      actuales.map((obra) => {
        const comprada = carritoAgrupado.find(
          (item) => item.id === obra.id
        );

        if (!comprada) {
          return obra;
        }

        return {
          ...obra,
          cantidad: obra.cantidad - comprada.cantidadCarrito,
        };
      })
    );

    alert("¡Compra simulada exitosamente! El stock ha sido actualizado.");

    setCarrito([]);
    setMostrarCarrito(false);
  };



  return (
    <div className="app">
      <div className="announcement">
        Descubre el talento independiente · Apoya a los creadores
      </div>

      <header className="header">
        <a href="#" className="logo">
          CREA<span>MARKET</span>
          <small>ARTE · CULTURA · CREATIVIDAD</small>
        </a>

        <nav className="nav">
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Explorar obras</a>
          <a href="#artistas">Artistas</a>
        </nav>


        <div className="header-actions">

          {usuarioActivo && (
            <button
              className="publish-button"
              onClick={() => setMostrarFormulario(true)}
            >
              + Publicar obra
            </button>
          )}

          <button
            className="icon-button"
            onClick={() => setMostrarCarrito(!mostrarCarrito)}
            aria-label="Ver carrito"
          >
            🛍️ <span className="cart-count">{carrito.length}</span>
          </button>

          {usuarioActivo ? (
            <>
              <button className="login-button">
                Hola, {usuarioActivo.nombre}
              </button>

              <button
                className="login-button"
                onClick={cerrarSesion}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <button
              className="login-button"
              onClick={() => {
                setMostrarLogin(true);
                setErrorLogin("");
                setMensajeLogin("");
              }}
            >
              Ingresar
            </button>
          )}

        </div>
      </header>

      {mostrarLogin && (
        <div
          className="register-overlay"
          onClick={() => setMostrarLogin(false)}
        >
          <div
            className="register-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="register-close"
              onClick={() => setMostrarLogin(false)}
            >
              ×
            </button>

            <span className="eyebrow">CREA MARKET · BIENVENIDO</span>

            <h2>Iniciar sesión</h2>

            <p>Accede a tu espacio creativo.</p>

            <form className="register-form" onSubmit={iniciarSesion}>
              <label>
                Correo electrónico
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={credencialesLogin.correo}
                  onChange={(e) =>
                    setCredencialesLogin({
                      ...credencialesLogin,
                      correo: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Contraseña
                <input
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  value={credencialesLogin.password}
                  onChange={(e) =>
                    setCredencialesLogin({
                      ...credencialesLogin,
                      password: e.target.value,
                    })
                  }
                  required
                />
              </label>

              {errorLogin && (
                <div className="register-error">
                  {errorLogin}
                </div>
              )}

              {mensajeLogin && (
                <div className="register-success">
                  {mensajeLogin}
                </div>
              )}

              <button type="submit" className="register-submit">
                Ingresar
              </button>
            </form>

            <button
              type="button"
              className="register-switch"
              onClick={() => {
                setMostrarLogin(false);
                setMostrarRegistro(true);
                setErrorRegistro("");
                setMensajeRegistro("");
              }}
            >
              ¿No tienes cuenta? Crear cuenta
            </button>

            <small className="register-note">
              CREA MARKET · Prototipo académico
            </small>
          </div>
        </div>
      )}



      {mostrarRegistro && (
        <div
          className="register-overlay"
          onClick={() => setMostrarRegistro(false)}
        >
          <div
            className="register-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="register-close"
              onClick={() => setMostrarRegistro(false)}
            >
              ×
            </button>

            <span className="eyebrow">CREA MARKET · COMUNIDAD</span>
            <h2>Crear una cuenta</h2>
            <p>Únete y descubre un espacio para la creatividad.</p>


            <form className="register-form" onSubmit={registrarUsuario}>
              <label>
                Nombre *
                <input
                  type="text"
                  placeholder="Ingresa tu nombre"
                  value={nuevoUsuario.nombre}
                  onChange={(e) =>
                    setNuevoUsuario({
                      ...nuevoUsuario,
                      nombre: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Apellido *
                <input
                  type="text"
                  placeholder="Ingresa tu apellido"
                  value={nuevoUsuario.apellido}
                  onChange={(e) =>
                    setNuevoUsuario({
                      ...nuevoUsuario,
                      apellido: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Correo electrónico *
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={nuevoUsuario.correo}
                  onChange={(e) =>
                    setNuevoUsuario({
                      ...nuevoUsuario,
                      correo: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Tipo de cuenta *
                <select
                  value={nuevoUsuario.tipoUsuario}
                  onChange={(e) =>
                    setNuevoUsuario({
                      ...nuevoUsuario,
                      tipoUsuario: e.target.value,
                    })
                  }
                  required
                >
                  <option value="ARTISTA">Artista</option>
                  <option value="COMPRADOR">Comprador</option>
                </select>
              </label>

              <label>
                Contraseña *
                <input
                  type="password"
                  placeholder="Ingresa una contraseña"
                  value={nuevoUsuario.password}
                  onChange={(e) =>
                    setNuevoUsuario({
                      ...nuevoUsuario,
                      password: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Confirmar contraseña *
                <input
                  type="password"
                  placeholder="Repite tu contraseña"
                  value={nuevoUsuario.confirmarPassword}
                  onChange={(e) =>
                    setNuevoUsuario({
                      ...nuevoUsuario,
                      confirmarPassword: e.target.value,
                    })
                  }
                  required
                />
              </label>

              {errorRegistro && (
                <div className="register-error">
                  {errorRegistro}
                </div>
              )}

              {mensajeRegistro && (
                <div className="register-success">
                  {mensajeRegistro}
                </div>
              )}

              <button type="submit" className="register-submit">
                Crear cuenta
              </button>
            </form>


            <small className="register-note">
              CREA MARKET · Prototipo académico
            </small>
          </div>
        </div>
      )}

      <main>
        <section className="hero" id="inicio">
          <div className="hero-content">
            <span className="eyebrow">UN ESPACIO PARA EL TALENTO</span>
            <h1>
              El arte que imaginas.
              <br />
              <span>El talento que merece ser visto.</span>
            </h1>
            <p>
              Descubre obras únicas de creadores independientes.
              Encuentra arte que te inspire y apoya a quienes lo hacen posible.
            </p>

            <a href="#catalogo" className="primary-button">
              Explorar colección <span>↗</span>
            </a>

            <div className="hero-stats">
              <div>
                <strong>Arte</strong>
                <small>Original</small>
              </div>
              <div>
                <strong>Talento</strong>
                <small>Independiente</small>
              </div>
              <div>
                <strong>Licencias</strong>
                <small>Transparentes</small>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <img
              src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1100&q=90"
              alt="Colección de arte contemporáneo"
            />
            <div className="hero-badge">
              <span>CREATIVIDAD</span>
              <strong>Sin límites.</strong>
            </div>
          </div>
        </section>

        <section className="catalog-section" id="catalogo">
          <div className="section-heading">
            <div>
              <span className="eyebrow">NUESTRA SELECCIÓN</span>
              <h2>Explora las obras</h2>
              <p>Encuentra piezas que conecten contigo.</p>
            </div>
          </div>

          <div className="catalog-tools">
            <div className="categories">
              {categorias.map((categoria) => (
                <button
                  key={categoria}
                  className={
                    categoriaActiva === categoria ? "category active" : "category"
                  }
                  onClick={() => setCategoriaActiva(categoria)}
                >
                  {categoria}
                </button>
              ))}
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Buscar obra o artista..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          <div className="art-grid">

            {obrasFiltradas.map((obra) => (
              <article className="art-card" key={obra.id}>
                <div className="art-image">
                  <img src={obra.imagen} alt={obra.titulo} />
                  <button
                    className={`favorite ${favoritos.includes(obra.id) ? "favorited" : ""
                      }`}
                    onClick={() => alternarFavorito(obra.id)}
                    aria-label="Añadir a favoritos"
                  >
                    {favoritos.includes(obra.id) ? "♥" : "♡"}
                  </button>
                  <span className="art-category">{obra.categoria}</span>
                </div>

                <div className="art-info">
                  <div>
                    <h3>{obra.titulo}</h3>
                    <p>por {obra.artista}</p>
                    <button
                      className="artist-profile-link"
                      onClick={() => setArtistaSeleccionado(obra.artista)}
                    >
                      Ver perfil del artista →
                    </button>

                  </div>
                  <div className="art-price-stock">
                    <strong className="price">S/ {obra.precio.toFixed(2)}</strong>

                    {obra.cantidad === undefined ? (
                      <small className="stock-unregistered">Stock no registrado</small>
                    ) : obra.cantidad === 0 ? (
                      <small className="stock-empty">Agotado</small>
                    ) : (
                      <small className="stock-available">
                        {obra.cantidad} unidades disponibles
                      </small>
                    )}
                  </div>
                </div>

                <button
                  className="add-cart-button"
                  onClick={() => agregarCarrito(obra)}
                >
                  + Añadir al carrito
                </button>
              </article>
            ))}
          </div>

          {obras.length === 0 ? (
            <div className="empty-results">
              No hay obras disponibles en CREA MARKET por el momento.
            </div>
          ) : obrasFiltradas.length === 0 ? (
            <div className="empty-results">
              No encontramos obras con esa búsqueda.
            </div>
          ) : null}
        </section>

        <section className="artists-section" id="artistas">
          <div className="artist-banner">
            <div>
              <span className="eyebrow">PARA CREADORES</span>
              <h2>Tu talento merece un espacio.</h2>
              <p>
                Comparte tus creaciones, presenta tu portafolio y descubre nuevas
                oportunidades para tu arte.
              </p>
              <button className="light-button">
                Conoce CREA MARKET ↗
              </button>
            </div>
            <div className="artist-decoration">✳</div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="#" className="logo footer-logo">
          CREA<span>MARKET</span>
        </a>
        <p>Un espacio donde la creatividad encuentra oportunidades.</p>
        <span>© 2026 CREA MARKET · Prototipo académico</span>
      </footer>

      {mostrarCarrito && (
        <div className="cart-overlay" onClick={() => setMostrarCarrito(false)}>
          <div className="cart-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h2>Tu carrito</h2>
              <button onClick={() => setMostrarCarrito(false)}>✕</button>
            </div>

            {carrito.length === 0 ? (
              <p className="empty-cart">Tu carrito aún está vacío.</p>
            ) : (
              <>
                <div className="cart-items">
                  {carritoAgrupado.map((obra) => (
                    <div className="cart-item" key={obra.id}>
                      <img src={obra.imagen} alt={obra.titulo} />

                      <div className="cart-item-info">
                        <strong>{obra.titulo}</strong>
                        <small>{obra.artista}</small>

                        <span>Precio unitario: S/ {obra.precio.toFixed(2)}</span>

                        <span>Cantidad: {obra.cantidadCarrito}</span>

                        <strong>
                          Subtotal: S/ {(obra.precio * obra.cantidadCarrito).toFixed(2)}
                        </strong>
                      </div>
                      <button
                        className="remove-item"
                        onClick={() => quitarCarrito(obra.id)}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span>Total</span>
                  <strong>S/ {total.toFixed(2)}</strong>
                </div>

                <button
                  className="checkout-button"
                  onClick={finalizarCompra}
                >
                  Continuar compra
                </button>
                <small className="prototype-note">
                  Prototipo académico · Pago simulado
                </small>
              </>
            )}
          </div>
        </div>
      )}


      {mostrarFormulario && (
        <div
          className="form-overlay"
          onClick={() => setMostrarFormulario(false)}
        >
          <div className="publish-modal" onClick={(e) => e.stopPropagation()}>
            <div className="form-header">
              <div>
                <span className="eyebrow">CREA MARKET · CREADORES</span>
                <h2>Publica tu obra</h2>
                <p>Comparte tu creatividad con nuestra comunidad.</p>
              </div>

              <button
                className="close-form"
                onClick={() => setMostrarFormulario(false)}
              >
                ×
              </button>
            </div>

            <form className="publish-form" onSubmit={publicarObra}>
              <label>
                Título de la obra *
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Ej. Colores de mi tierra"
                  value={nuevaObra.titulo}
                  onChange={(e) =>
                    setNuevaObra({ ...nuevaObra, titulo: e.target.value })
                  }
                />
              </label>



              <div className="form-row">
                <label>
                  Categoría *
                  <select
                    value={nuevaObra.categoria}
                    onChange={(e) =>
                      setNuevaObra({ ...nuevaObra, categoria: e.target.value })
                    }
                  >
                    <option value="Pintura">Pintura</option>
                    <option value="Digital">Arte digital</option>
                    <option value="Fotografía">Fotografía</option>
                  </select>
                </label>

                <label>
                  Precio (S/) *
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    placeholder="50.00"
                    value={nuevaObra.precio}
                    onChange={(e) =>
                      setNuevaObra({ ...nuevaObra, precio: e.target.value })
                    }
                  />
                </label>

                <label>
                  Cantidad disponible *
                  <input
                    type="number"
                    required
                    min="1"
                    step="1"
                    placeholder="Ej. 5"
                    value={nuevaObra.cantidad}
                    onChange={(e) =>
                      setNuevaObra({ ...nuevaObra, cantidad: e.target.value })
                    }
                  />
                </label>
              </div>

              <label>
                URL de la imagen
                <input
                  type="url"
                  placeholder="https://..."
                  value={nuevaObra.imagen}
                  onChange={(e) =>
                    setNuevaObra({ ...nuevaObra, imagen: e.target.value })
                  }
                />
              </label>

              <label className="image-upload-label">
                O selecciona una imagen desde tu computadora
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const archivo = e.target.files[0];

                    if (!archivo) return;

                    const lector = new FileReader();

                    lector.onload = () => {
                      setNuevaObra({
                        ...nuevaObra,
                        imagen: lector.result,
                      });
                    };

                    lector.readAsDataURL(archivo);
                  }}
                />
              </label>

              {nuevaObra.imagen && (
                <div className="image-preview">
                  <p>Vista previa de la imagen:</p>
                  <img
                    src={nuevaObra.imagen}
                    alt="Vista previa de la obra"
                  />
                </div>
              )}

              <label>
                Descripción de la obra
                <textarea
                  rows="3"
                  maxLength={500}
                  placeholder="Describe tu creación, inspiración y técnica..."
                  value={nuevaObra.descripcion}
                  onChange={(e) =>
                    setNuevaObra({ ...nuevaObra, descripcion: e.target.value })
                  }
                />
              </label>

              <label>
                Licencia de uso *
                <select
                  value={nuevaObra.licencia}
                  onChange={(e) =>
                    setNuevaObra({ ...nuevaObra, licencia: e.target.value })
                  }
                >
                  <option value="Uso personal">Uso personal</option>
                  <option value="Uso comercial">Uso comercial</option>
                  <option value="Uso editorial">Uso editorial</option>
                </select>
              </label>

              <div className="license-note">
                <strong>ⓘ Condiciones de uso</strong>
                <p>
                  La licencia seleccionada representa las condiciones de uso
                  que se mostrarán en este prototipo académico.
                </p>
              </div>

              <div className="form-buttons">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="submit-publish">
                  Publicar obra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {artistaSeleccionado && (
        <div
          className="profile-overlay"
          onClick={() => setArtistaSeleccionado(null)}
        >
          <div
            className="artist-profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="profile-close"
              onClick={() => setArtistaSeleccionado(null)}
            >
              ✕
            </button>

            <div className="artist-profile-header">
              <div className="artist-avatar">
                {perfilesArtistas[artistaSeleccionado]?.foto ? (
                  <img
                    src={perfilesArtistas[artistaSeleccionado].foto}
                    alt={`Perfil de ${artistaSeleccionado}`}
                  />
                ) : (
                  artistaSeleccionado.charAt(0).toUpperCase()
                )}
              </div>

              <h2>{artistaSeleccionado}</h2>
              <p>
                {perfilesArtistas[artistaSeleccionado]?.especialidad ||
                  "Artista independiente"}{" "}
                · CREA MARKET
              </p>
              <button
                className="edit-profile-button"
                onClick={() => {
                  const perfilActual = perfilesArtistas[artistaSeleccionado] || {
                    biografia: "",
                    especialidad: "",
                    foto: "",
                  };

                  setPerfilEdicion(perfilActual);
                  setMostrarEdicionPerfil(true);
                }}
              >
                ✎ Editar perfil
              </button>
            </div>

            <div className="artist-biography">
              <h3>Sobre el artista</h3>
              <p>
                {perfilesArtistas[artistaSeleccionado]?.biografia ||
                  "Este artista aún no ha agregado una biografía. ¡Pronto podrás conocer más sobre su historia y su inspiración!"}
              </p>
            </div>

            <div className="artist-gallery">
              <h3>Obras de {artistaSeleccionado}</h3>

              <div className="artist-works-grid">
                {obras
                  .filter((obra) => obra.artista === artistaSeleccionado)
                  .map((obra) => (
                    <div className="artist-work-card" key={obra.id}>
                      <img src={obra.imagen} alt={obra.titulo} />
                      <h4>{obra.titulo}</h4>
                      <p>{obra.categoria}</p>
                      <strong>S/ {obra.precio.toFixed(2)}</strong>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {mostrarEdicionPerfil && (
        <div className="profile-overlay edit-overlay">
          <div className="artist-profile-modal edit-modal">
            <button
              className="profile-close"
              onClick={() => setMostrarEdicionPerfil(false)}
            >
              ✕
            </button>

            <h2>Editar perfil de artista</h2>

            <div className="profile-edit-form">
              <label>
                Especialidad artística
                <input
                  type="text"
                  placeholder="Ej. Pintura, arte digital, fotografía"
                  value={perfilEdicion.especialidad}
                  onChange={(e) =>
                    setPerfilEdicion({
                      ...perfilEdicion,
                      especialidad: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Biografía
                <textarea
                  rows="5"
                  placeholder="Cuéntanos sobre el artista..."
                  value={perfilEdicion.biografia}
                  onChange={(e) =>
                    setPerfilEdicion({
                      ...perfilEdicion,
                      biografia: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Foto de perfil
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const archivo = e.target.files[0];
                    if (!archivo) return;

                    const lector = new FileReader();

                    lector.onload = () => {
                      setPerfilEdicion({
                        ...perfilEdicion,
                        foto: lector.result,
                      });
                    };

                    lector.readAsDataURL(archivo);
                  }}
                />
              </label>

              {perfilEdicion.foto && (
                <div className="image-preview">
                  <p>Vista previa del perfil</p>
                  <img
                    src={perfilEdicion.foto}
                    alt="Foto de perfil"
                    className="profile-photo-preview"
                  />
                </div>
              )}

              <div className="form-buttons">
                <button
                  className="cancel-button"
                  onClick={() => setMostrarEdicionPerfil(false)}
                >
                  Cancelar
                </button>

                <button
                  className="submit-publish"
                  onClick={() => {
                    if (!perfilEdicion.especialidad.trim() || !perfilEdicion.biografia.trim()) {
                      alert("Completa los campos obligatorios: especialidad y biografía.");
                      return;
                    }

                    setPerfilesArtistas({
                      ...perfilesArtistas,
                      [artistaSeleccionado]: perfilEdicion,
                    });

                    setMostrarEdicionPerfil(false);
                  }}
                >
                  Guardar perfil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;