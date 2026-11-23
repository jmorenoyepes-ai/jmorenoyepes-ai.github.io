"use client";
/**
 * Activa el scroll suave (librería Lenis) en toda la página.
 * `anchors: true` hace que los enlaces tipo href="#proyectos" también se deslicen suave.
 */
import { ReactLenis } from "lenis/react";

export default function ScrollSuave({ children }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: { offset: -70 } }}>
      {children}
    </ReactLenis>
  );
}
