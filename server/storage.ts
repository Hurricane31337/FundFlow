// This application does not require persistent storage
// as it only proxies requests to the Scavenger API

export interface IStorage {
  // No storage methods needed for this application
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
