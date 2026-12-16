/** Время уже занято другой активной записью. */
export class SlotTakenError extends Error {
  constructor() {
    super("Это время уже занято другой записью");
    this.name = "SlotTakenError";
  }
}

/** Запись или услуга не найдены. */
export class NotFoundError extends Error {
  constructor(message = "Не найдено") {
    super(message);
    this.name = "NotFoundError";
  }
}
