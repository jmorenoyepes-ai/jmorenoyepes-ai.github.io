"use client";
/**
 * 🧑‍💻 AVATAR ESTILIZADO DE ALEJO — versión desarrollador (hecho 100% con código)
 * =====================================================================
 * Un muñeco 3D armado con figuras básicas (esferas, cápsulas, cajas):
 * pelo oscuro, gafas, hoodie oscuro con el logo </>, audífonos al cuello,
 * jean oscuro y tenis. A su lado flota un panel con código y unos símbolos
 * ({ }, </>, ;) que giran a su alrededor.
 *
 * Cómo funciona la animación:
 *  - useRef guarda referencias a partes del cuerpo (cabeza, brazo, ojos...).
 *  - useFrame es un hook de R3F que se ejecuta en CADA FRAME (~60 veces/seg).
 *    Ahí movemos las partes poco a poco usando "lerp" (interpolación lineal):
 *        valor = valor + (objetivo - valor) * 0.1
 *    → el valor se acerca al objetivo suavemente, sin saltos.
 *
 * Las "texturas" (logo, código, símbolos) se dibujan en un <canvas> 2D normal
 * y se convierten en textura 3D con THREE.CanvasTexture.
 *
 * Este avatar se reemplaza por tu modelo real (.glb) cuando lo tengas
 * (ver `modeloAvatar` en src/data/perfil.js).
 * =====================================================================
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mouseGlobal } from "./mouseGlobal";

// Colores del avatar
const PIEL = "#d39a76";
const PELO = "#17110e";
const HOODIE = "#1c2a23";
const HOODIE_OSCURO = "#14201a";
const JEAN = "#1d2b3a";
const VERDE = "#2ee67f";
const BLANCO = "#eef3f0";

/** Utilidad: dibuja en un canvas con la función `pintar` y lo vuelve textura */
function useTexturaCanvas(ancho, alto, pintar) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = alto;
    pintar(c.getContext("2d"), ancho, alto);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Texto en un canvas transparente (para el logo del pecho y los símbolos flotantes) */
function pintarTexto(texto, color, tam) {
  return (ctx, w, h) => {
    ctx.font = `700 ${tam}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.fillText(texto, w / 2, h / 2);
  };
}

/** Panel de "editor de código": líneas con colores de resaltado de sintaxis */
function pintarCodigo(ctx, w, h) {
  ctx.fillStyle = "rgba(6, 20, 13, 0.92)";
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(46, 230, 127, 0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Barra superior con 3 puntos
  ["#4b5a52", "#4b5a52", VERDE].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(34 + i * 30, 32, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  // Cada línea es una lista de [texto, color]
  const lineas = [
    [["const ", "#7fd6ff"], ["api", BLANCO], [" = ", "#8aa397"], ["express", "#ffd27a"], ["();", "#8aa397"]],
    [],
    [["api", BLANCO], [".get(", "#8aa397"], ['"/proyectos"', "#ffd27a"], [", ", "#8aa397"], ["async", "#7fd6ff"]],
    [["  (req, res) => {", "#8aa397"]],
    [["  const ", "#7fd6ff"], ["datos", BLANCO], [" = ", "#8aa397"], ["await", "#7fd6ff"]],
    [["    Proyecto", VERDE], [".find();", "#8aa397"]],
    [["  res", BLANCO], [".json(", "#8aa397"], ["datos", BLANCO], [");", "#8aa397"]],
    [["});", "#8aa397"]],
  ];
  ctx.font = '600 30px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = "top";
  lineas.forEach((partes, n) => {
    ctx.fillStyle = "#3b4d44";
    ctx.fillText(String(n + 1), 26, 74 + n * 42);
    let x = 70;
    partes.forEach(([txt, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(txt, x, 74 + n * 42);
      x += ctx.measureText(txt).width;
    });
  });
}

export default function AvatarEstilizado() {
  const raiz = useRef();
  const torso = useRef();
  const cabeza = useRef();
  const ojos = useRef();
  const brazoSaludo = useRef();
  const antebrazoSaludo = useRef();
  const brazoOtro = useRef();
  const panel = useRef();
  const simbolos = useRef();
  const anillo = useRef();
  // Hasta qué segundo debe estar saludando (empieza saludando al cargar)
  const saludarHasta = useRef(2.8);
  // Cuando haces clic levantamos esta "bandera"; el próximo frame la lee y saluda
  const pedirSaludo = useRef(false);
  const proximoParpadeo = useRef(2);

  const texLogo = useTexturaCanvas(256, 128, pintarTexto("</>", VERDE, 84));
  const texCodigo = useTexturaCanvas(640, 420, pintarCodigo);
  const texLlaves = useTexturaCanvas(128, 128, pintarTexto("{ }", VERDE, 64));
  const texEtiqueta = useTexturaCanvas(128, 128, pintarTexto("</>", "#9ff5c4", 52));
  const texPuntoComa = useTexturaCanvas(128, 128, pintarTexto(";", "#ffd27a", 80));

  // Se ejecuta en cada frame. state.clock.elapsedTime = segundos desde que empezó.
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const suave = 1 - Math.pow(0.001, delta); // lerp independiente de los FPS

    // Entrada: crece desde 0.6 a 1
    const s = THREE.MathUtils.lerp(raiz.current.scale.x, 1, suave * 0.6);
    raiz.current.scale.setScalar(s);

    // Flotar suavemente y girar el cuerpo un poco hacia el mouse
    raiz.current.position.y = Math.sin(t * 1.3) * 0.03;
    raiz.current.rotation.y = THREE.MathUtils.lerp(raiz.current.rotation.y, mouseGlobal.x * 0.35, suave * 0.5);

    // Respirar
    torso.current.scale.y = 1 + Math.sin(t * 2.2) * 0.015;

    // Cabeza: mira hacia el mouse
    cabeza.current.rotation.y = THREE.MathUtils.lerp(cabeza.current.rotation.y, mouseGlobal.x * 0.5, suave);
    cabeza.current.rotation.x = THREE.MathUtils.lerp(cabeza.current.rotation.x, -mouseGlobal.y * 0.3, suave);

    // Parpadeo cada ~3-5 segundos
    if (t > proximoParpadeo.current) {
      ojos.current.scale.y = 0.1;
      if (t > proximoParpadeo.current + 0.12) {
        ojos.current.scale.y = 1;
        proximoParpadeo.current = t + 3 + Math.random() * 2;
      }
    }

    if (pedirSaludo.current) {
      saludarHasta.current = t + 2.4;
      pedirSaludo.current = false;
    }

    // Saludo: sube el brazo y mueve la mano de lado a lado
    const saludando = t < saludarHasta.current;
    const objetivoBrazo = saludando ? 2.65 : 0.14;
    brazoSaludo.current.rotation.z = THREE.MathUtils.lerp(brazoSaludo.current.rotation.z, objetivoBrazo, suave * 0.8);
    antebrazoSaludo.current.rotation.z = saludando ? Math.sin(t * 11) * 0.45 : antebrazoSaludo.current.rotation.z * 0.9;
    // El otro brazo se balancea un poquito
    brazoOtro.current.rotation.z = -0.14 + Math.sin(t * 2.2) * 0.03;

    // Panel de código: flota y se inclina un poco con el mouse
    panel.current.position.y = 0.42 + Math.sin(t * 1.1 + 1) * 0.05;
    panel.current.rotation.y = THREE.MathUtils.lerp(panel.current.rotation.y, 0.45 + mouseGlobal.x * 0.15, suave * 0.4);

    // Los símbolos giran alrededor del avatar
    simbolos.current.rotation.y = t * 0.35;
    // El anillo de la plataforma gira despacio
    anillo.current.rotation.z = -t * 0.3;
  });

  const saludar = (e) => {
    e.stopPropagation();
    pedirSaludo.current = true;
  };

  return (
    <>
      {/* ---------- Panel de código flotante (detrás, a la izquierda) ---------- */}
      <mesh ref={panel} position={[-0.72, 0.42, -0.55]} rotation={[0, 0.45, 0]}>
        <planeGeometry args={[0.92, 0.6]} />
        <meshBasicMaterial map={texCodigo} transparent toneMapped={false} />
      </mesh>

      {/* ---------- Símbolos que orbitan (sprites: siempre miran a la cámara) ---------- */}
      <group ref={simbolos} position={[0, 0, 0]}>
        {[
          [texLlaves, 0, 0.75, 0.32],
          [texEtiqueta, 2.1, 0.05, 0.3],
          [texPuntoComa, 4.2, -0.6, 0.26],
        ].map(([tex, angulo, y, tam], i) => (
          <sprite key={i} position={[Math.cos(angulo) * 0.95, y, Math.sin(angulo) * 0.95]} scale={[tam, tam, 1]}>
            <spriteMaterial map={tex} transparent toneMapped={false} />
          </sprite>
        ))}
      </group>

      <group
        ref={raiz}
        scale={0.6}
        onClick={saludar}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        {/* ---------- Plataforma tecnológica ---------- */}
        <mesh position={[0, -1.27, 0]}>
          <cylinderGeometry args={[0.95, 1, 0.05, 48]} />
          <meshStandardMaterial color="#0b1a13" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh ref={anillo} position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {/* Anillo "punteado": un arco de 3/4 de círculo que gira */}
          <ringGeometry args={[0.8, 0.83, 64, 1, 0, Math.PI * 1.5]} />
          <meshBasicMaterial color={VERDE} transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -1.243, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.61, 64]} />
          <meshBasicMaterial color="#9ff5c4" transparent opacity={0.35} />
        </mesh>

        {/* ---------- Piernas: tenis + jean ---------- */}
        {[-1, 1].map((lado) => (
          <group key={lado} position={[lado * 0.13, 0, 0]}>
            {/* Tenis blanco con suela gris */}
            <RoundedBox args={[0.17, 0.11, 0.31]} radius={0.045} position={[0, -1.18, 0.04]}>
              <meshStandardMaterial color={BLANCO} />
            </RoundedBox>
            <mesh position={[0, -1.225, 0.04]}>
              <boxGeometry args={[0.172, 0.025, 0.31]} />
              <meshStandardMaterial color="#9aa8a1" />
            </mesh>
            {/* Pierna del jean */}
            <mesh position={[0, -0.86, 0]}>
              <capsuleGeometry args={[0.085, 0.5, 6, 12]} />
              <meshStandardMaterial color={JEAN} roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* ---------- Cadera (jean) ---------- */}
        <RoundedBox args={[0.5, 0.24, 0.3]} radius={0.08} position={[0, -0.52, 0]}>
          <meshStandardMaterial color={JEAN} roughness={0.85} />
        </RoundedBox>

        {/* ---------- Torso con hoodie ---------- */}
        <group ref={torso} position={[0, -0.06, 0]}>
          <RoundedBox args={[0.6, 0.68, 0.34]} radius={0.14} smoothness={6}>
            <meshStandardMaterial color={HOODIE} roughness={0.9} />
          </RoundedBox>
          {/* Resorte inferior del hoodie */}
          <RoundedBox args={[0.58, 0.07, 0.33]} radius={0.03} position={[0, -0.33, 0]}>
            <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
          </RoundedBox>
          {/* Bolsillo canguro */}
          <RoundedBox args={[0.34, 0.14, 0.02]} radius={0.01} position={[0, -0.2, 0.17]}>
            <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
          </RoundedBox>
          {/* Logo </> en el pecho */}
          <mesh position={[0, 0.07, 0.172]}>
            <planeGeometry args={[0.26, 0.13]} />
            <meshBasicMaterial map={texLogo} transparent toneMapped={false} />
          </mesh>
          {/* Cordones del hoodie */}
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.06, 0.2, 0.172]}>
              <capsuleGeometry args={[0.008, 0.12, 4, 6]} />
              <meshStandardMaterial color="#cfd8d3" />
            </mesh>
          ))}
          {/* Capucha recogida detrás del cuello */}
          <mesh position={[0, 0.3, -0.08]} rotation={[Math.PI / 2 + 0.3, 0, 0]}>
            <torusGeometry args={[0.15, 0.06, 10, 24]} />
            <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
          </mesh>
        </group>

        {/* ---------- Cuello ---------- */}
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.14, 16]} />
          <meshStandardMaterial color={PIEL} />
        </mesh>

        {/* ---------- Audífonos alrededor del cuello ---------- */}
        <group position={[0, 0.27, 0.02]}>
          <mesh rotation={[Math.PI / 2 - 0.25, 0, 0]}>
            <torusGeometry args={[0.13, 0.017, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#0c0f0e" metalness={0.5} roughness={0.4} />
          </mesh>
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.135, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
              <meshStandardMaterial color="#0c0f0e" metalness={0.5} roughness={0.4} emissive={VERDE} emissiveIntensity={0.08} />
            </mesh>
          ))}
        </group>

        {/* ---------- Cabeza (gira hacia el mouse) ---------- */}
        <group ref={cabeza} position={[0, 0.36, 0]}>
          <mesh position={[0, 0.27, 0]} scale={[1, 1.1, 1]}>
            <sphereGeometry args={[0.27, 32, 32]} />
            <meshStandardMaterial color={PIEL} roughness={0.6} />
          </mesh>
          {/* Pelo: casquete superior + flequillo */}
          <mesh position={[0, 0.31, -0.015]} rotation={[-0.35, 0, 0]} scale={[1, 1.05, 1]}>
            <sphereGeometry args={[0.29, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            <meshStandardMaterial color={PELO} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          {[-0.12, -0.04, 0.05, 0.13].map((x, i) => (
            <mesh key={i} position={[x, 0.5, 0.18]} rotation={[0.9, 0, (i - 1.5) * -0.25]}>
              <capsuleGeometry args={[0.045, 0.1, 4, 8]} />
              <meshStandardMaterial color={PELO} roughness={0.9} />
            </mesh>
          ))}
          {/* Orejas */}
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.265, 0.26, 0]} scale={[0.6, 1, 0.8]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color={PIEL} />
            </mesh>
          ))}
          {/* Ojos (se escalan en Y para parpadear) */}
          <group ref={ojos} position={[0, 0.29, 0.245]}>
            {[-1, 1].map((lado) => (
              <group key={lado} position={[lado * 0.09, 0, 0]}>
                <mesh>
                  <sphereGeometry args={[0.03, 16, 16]} />
                  <meshStandardMaterial color="#120c09" roughness={0.2} />
                </mesh>
                <mesh position={[0.01, 0.012, 0.024]}>
                  <sphereGeometry args={[0.008, 8, 8]} />
                  <meshBasicMaterial color="white" />
                </mesh>
              </group>
            ))}
          </group>
          {/* Gafas: dos marcos redondos + puente + patas */}
          <group position={[0, 0.29, 0.285]}>
            {[-1, 1].map((lado) => (
              <group key={lado}>
                <mesh position={[lado * 0.09, 0, 0]}>
                  <torusGeometry args={[0.058, 0.009, 8, 28]} />
                  <meshStandardMaterial color="#0b0d0c" metalness={0.6} roughness={0.3} />
                </mesh>
                {/* Vidrio con un leve reflejo verde */}
                <mesh position={[lado * 0.09, 0, -0.002]}>
                  <circleGeometry args={[0.055, 24]} />
                  <meshStandardMaterial color="#9ff5c4" transparent opacity={0.12} metalness={0.9} roughness={0.05} />
                </mesh>
                <mesh position={[lado * 0.2, 0.005, -0.13]} rotation={[0, lado * 0.25, 0]}>
                  <boxGeometry args={[0.008, 0.01, 0.24]} />
                  <meshStandardMaterial color="#0b0d0c" />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[0.06, 0.01, 0.01]} />
              <meshStandardMaterial color="#0b0d0c" />
            </mesh>
          </group>
          {/* Cejas */}
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.09, 0.375, 0.25]} rotation={[0, 0, lado * -0.08]}>
              <boxGeometry args={[0.09, 0.02, 0.02]} />
              <meshStandardMaterial color={PELO} />
            </mesh>
          ))}
          {/* Nariz */}
          <mesh position={[0, 0.225, 0.275]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#c48764" />
          </mesh>
          {/* Sonrisa */}
          <mesh position={[0, 0.165, 0.255]} rotation={[0.2, 0, Math.PI]}>
            <torusGeometry args={[0.045, 0.009, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#5a2a1e" />
          </mesh>
        </group>

        {/* ---------- Brazo que saluda (lado derecho de la pantalla) ---------- */}
        <group ref={brazoSaludo} position={[0.35, 0.16, 0]} rotation={[0, 0, 0.14]}>
          <Brazo refAntebrazo={antebrazoSaludo} />
        </group>
        {/* ---------- Otro brazo ---------- */}
        <group ref={brazoOtro} position={[-0.35, 0.16, 0]} rotation={[0, 0, -0.14]}>
          <Brazo />
        </group>
      </group>
    </>
  );
}

/** Un brazo con manga larga de hoodie: brazo + antebrazo (manga) + puño + mano */
function Brazo({ refAntebrazo }) {
  return (
    <>
      <mesh position={[0, -0.1, 0]}>
        <capsuleGeometry args={[0.088, 0.14, 6, 12]} />
        <meshStandardMaterial color={HOODIE} roughness={0.9} />
      </mesh>
      {/* El "codo": un grupo con su propio pivote para mover el antebrazo */}
      <group ref={refAntebrazo} position={[0, -0.25, 0]}>
        <mesh position={[0, -0.1, 0]}>
          <capsuleGeometry args={[0.075, 0.14, 6, 12]} />
          <meshStandardMaterial color={HOODIE} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.05, 16]} />
          <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <sphereGeometry args={[0.066, 16, 16]} />
          <meshStandardMaterial color={PIEL} />
        </mesh>
      </group>
    </>
  );
}
