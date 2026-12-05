export type Pest = {
  id: string;
  name: string;
  baseTemp: number; // нижній поріг розвитку, °C
  target: number; // сума ефективних температур для події, °C·діб
  event: string; // що саме прогнозуємо
  startMonthDay: string; // з якого дня рахуємо, MM-DD
  verified: boolean; // чи параметри підтверджені агрономом
};

// УВАГА: значення орієнтовні, для демонстрації. Перед реальним використанням
// кожен рядок треба звірити з довідниками / агрономом і поставити verified: true.
export const PESTS: Pest[] = [
  { id: 'flea-beetle', name: 'Хрестоцвіта блішка', baseTemp: 10, target: 100, event: 'Масовий наліт жуків', startMonthDay: '03-01', verified: false },
  { id: 'cotton-bollworm', name: 'Бавовникова совка', baseTemp: 10, target: 700, event: 'Масовий вихід гусені', startMonthDay: '03-01', verified: false },
  { id: 'corn-borer', name: 'Стебловий метелик', baseTemp: 10, target: 400, event: 'Початок льоту метеликів', startMonthDay: '03-01', verified: false },
];

export function seasonStart(pest: Pest, today = new Date()): string {
  return `${today.getFullYear()}-${pest.startMonthDay}`;
}
