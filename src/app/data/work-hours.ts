/**
 * Horas de trabajo aproximadas desde una fecha: días laborables (lunes a viernes) hasta hoy,
 * menos los días libres del año (vacaciones y festivos) en proporción, por horas al día.
 * Se redondea hacia abajo a centenas: es una cifra orientativa ("+5.800"), no un registro.
 */
export function workHoursSince(
  start: Date,
  { hoursPerDay, daysOffPerYear, today = new Date() }: { hoursPerDay: number; daysOffPerYear: number; today?: Date },
): number {
  let workdays = 0;
  for (const day = new Date(start); day <= today; day.setDate(day.getDate() + 1)) {
    const weekday = day.getDay();
    if (weekday !== 0 && weekday !== 6) workdays++;
  }
  const years = (today.getTime() - start.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  const daysOff = Math.round(daysOffPerYear * years);
  const hours = Math.max(0, workdays - daysOff) * hoursPerDay;
  return Math.floor(hours / 100) * 100;
}

/** Número con punto de miles ("5800" → "5.800"), como se escribe en la web. */
export function withThousands(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
