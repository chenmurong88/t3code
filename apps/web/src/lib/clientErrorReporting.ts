// This fork never sends automatic client error reports.
import type { ClientErrorSource } from "@t3tools/contracts";

export function reportClientError(_source: ClientErrorSource, _error: unknown): void {}

export function startClientErrorReporting(): void {}
