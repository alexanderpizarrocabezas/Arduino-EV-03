
import { useState } from "react";
import "./App.css";

function App() {
  const [port, setPort] = useState(null);
  const [conectado, setConectado] = useState(false);

  const [luces, setLuces] = useState({
    4: false,
    5: false,
    6: false,
    7: false,
  });

  const habitaciones = [
    { id: 4, nombre: "Sala con comedor", icono: "🛋️", comando: "SALA" },
    { id: 5, nombre: "Habitación pequeña", icono: "🛏️", comando: "PEQUENA" },
    { id: 6, nombre: "Habitación grande", icono: "🛌", comando: "GRANDE" },
    { id: 7, nombre: "Baño", icono: "🚿", comando: "BANO" },
  ];

  async function conectarArduino() {
    try {
      if (!("serial" in navigator)) {
        alert("El Web Serial API no está disponible. Usa Google Chrome o Microsoft Edge en localhost.");
        return;
      }

      const nuevoPuerto = await navigator.serial.requestPort();
      await nuevoPuerto.open({ baudRate: 9600 });
      await new Promise(resolve => setTimeout(resolve, 2000));

      setPort(nuevoPuerto);
      setConectado(true);
      alert("¡Arduino conectado correctamente!");
    } catch (error) {
      console.error(error);

      if (error?.name === "NotFoundError") {
        alert("No se seleccionó ningún puerto Arduino.");
      } else if (error?.name === "NetworkError") {
        alert("El puerto está ocupado o no responde. Cierra Arduino IDE, Monitor Serie y otros programas que lo estén usando.");
      } else if (error?.name === "SecurityError") {
        alert("El navegador bloqueó el puerto. Abre la página desde localhost y permite el acceso USB.");
      } else if (error?.name === "InvalidStateError") {
        alert("El puerto Arduino ya está abierto en esta página o en otra aplicación.");
      } else {
        alert(`No se pudo conectar: ${error?.message || "error desconocido"}`);
      }
    }
  }

  async function enviarComando(comando) {
    if (!port || !conectado) {
      alert("Primero conecta el Arduino.");
      return;
    }

    try {
      const writer = port.writable.getWriter();

      await writer.write(
        new TextEncoder().encode(comando + "\n")
      );

      writer.releaseLock();
    } catch (error) {
      console.error(error);
      alert("Error al enviar el comando al Arduino.");
      return;
    }

    const [habitacion, accion] = comando.split("_");
    const encontrada = habitaciones.find(
      (h) => h.comando === habitacion
    );

    if (encontrada) {
      setLuces((anterior) => ({
        ...anterior,
        [encontrada.id]: accion === "ON",
      }));
    }
  }

  const encendidas = Object.values(luces).filter(Boolean).length;

  return (
    <div className="app">
      <header className="encabezado">
        <div>
          <h1>🏠 Mi Casa Inteligente</h1>
          <p>Panel de control de iluminación domótica</p>
        </div>

        <span className="estado">
          {conectado ? "● Arduino conectado" : "● Arduino desconectado"}
        </span>
      </header>

      <main>
        <section className="resumen">
          <h2>Control de habitaciones</h2>
          <p>Administra las luces de tu hogar.</p>

          <button
            className="boton conectar"
            onClick={conectarArduino}
            disabled={conectado}
          >
            {conectado ? "Arduino conectado" : "Conectar Arduino USB"}
          </button>

          <div className="contador">
            💡 Luces encendidas: {encendidas} de 4
          </div>
        </section>

        <section className="habitaciones">
          {habitaciones.map((h) => (
            <article className="tarjeta" key={h.id}>
              <div className="icono">{h.icono}</div>
              <h3>{h.nombre}</h3>

              <p>
                Estado:{" "}
                <strong className={luces[h.id] ? "encendida" : "apagada"}>
                  {luces[h.id] ? "Encendida" : "Apagada"}
                </strong>
              </p>

              <div className="acciones">
                <button
                  className="boton encender"
                  disabled={!conectado || luces[h.id]}
                  onClick={() => enviarComando(h.comando + "_ON")}
                >
                  Encender
                </button>

                <button
                  className="boton apagar"
                  disabled={!conectado || !luces[h.id]}
                  onClick={() => enviarComando(h.comando + "_OFF")}
                >
                  Apagar
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      <footer>
        Proyecto de Domótica | Arduino Uno + React
      </footer>
    </div>
  );
}

export default App;
