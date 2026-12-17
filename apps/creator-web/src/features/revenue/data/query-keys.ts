export const revenueKeys = {
  all: ["revenue"] as const,
  dashboard: () => [...revenueKeys.all, "dashboard"] as const,
  banks: () => [...revenueKeys.all, "banks"] as const,
  resolveAccount: (bankCode: string, accountNumber: string) =>
    [...revenueKeys.all, "resolve-account", bankCode, accountNumber] as const,
}
