export class TokenRefreshRequiredError extends Error {
  constructor(message = "Token refresh must be persisted via a route handler.") {
    super(message);
    this.name = "TokenRefreshRequiredError";
  }
}
