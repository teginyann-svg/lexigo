import {
  FUSEE_ALTITUDE_DAMAGE,
  FUSEE_ALTITUDE_GAIN,
  FUSEE_ALTITUDE_LOSS,
  FUSEE_ASTEROID_ALTITUDE,
  FUSEE_CRUISE_ALTITUDE,
  FUSEE_MAX_ALTITUDE_DISPLAY,
} from "./fuseeTypes";

/** Le vaisseau est dans le champ d'astéroïdes (zone basse). */
export function isInAsteroidField(altitude: number): boolean {
  return altitude <= FUSEE_ASTEROID_ALTITUDE;
}

/** Dégâts d'énergie dans le champ d'astéroïdes. */
export function applyAsteroidFieldDamage(altitude: number, energy: number): number {
  if (!isInAsteroidField(altitude)) return energy;
  return Math.max(0, energy - FUSEE_ALTITUDE_DAMAGE);
}

export function altitudeDisplayPercent(altitude: number): number {
  return Math.min(100, Math.round((altitude / FUSEE_MAX_ALTITUDE_DISPLAY) * 100));
}

export function cruiseAltitudePercent(): number {
  return altitudeDisplayPercent(FUSEE_CRUISE_ALTITUDE);
}

export function asteroidZoneTopPercent(): number {
  return altitudeDisplayPercent(FUSEE_ASTEROID_ALTITUDE);
}

/** Remonte d'un palier (plafond = altitude de croisière). */
export function climbAltitudeOneTier(altitude: number): number {
  return Math.min(FUSEE_CRUISE_ALTITUDE, altitude + FUSEE_ALTITUDE_GAIN);
}

/** Descend d'un palier (plancher = 0). */
export function dropAltitudeOneTier(altitude: number): number {
  return Math.max(0, altitude - FUSEE_ALTITUDE_LOSS);
}
