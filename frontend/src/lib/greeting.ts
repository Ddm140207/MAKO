"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

const PHRASES = [
  "Tú pones la meta, MAKO hace el trabajo pesado.",
  "Menos papeleo, más negocios.",
  "Hoy es un buen día para cerrar un buen trato.",
  "Cuéntame qué necesitas y yo me encargo.",
  "Tu cadena de suministro, en piloto automático.",
  "Buenos proveedores, buenos precios, sin dolores de cabeza.",
  "Lo importante primero: dime qué necesitas.",
];

/**
 * Time-of-day greeting and a phrase that changes every day.
 * Uses useSyncExternalStore so the server render stays neutral and there is no hydration mismatch.
 */
export function useGreeting(firstName?: string) {
  const hour = useSyncExternalStore(noop, () => new Date().getHours(), () => -1);
  const day = useSyncExternalStore(noop, () => Math.floor(Date.now() / 86_400_000), () => 0);
  const hello = hour < 0 ? "Hola" : hour >= 5 && hour < 12 ? "Buenos días" : hour >= 12 && hour < 19 ? "Buenas tardes" : "Buenas noches";
  return { greeting: firstName ? `${hello}, ${firstName}` : hello, phrase: PHRASES[day % PHRASES.length] };
}
