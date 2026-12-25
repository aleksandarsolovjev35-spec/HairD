export class SlotTakenError extends Error {
  constructor() {
    super("Это время уже занято");
    this.name = "SlotTakenError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}
