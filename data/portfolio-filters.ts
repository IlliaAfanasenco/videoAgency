/** Portfolio filter ids, in the client-approved order (labels: messages `portfolio.filters`). */
export const portfolioFilters = [
  "commercial",
  "hotels",
  "tourism",
  "events",
  "weddings",
  "photography",
  "social",
  "aerial",
] as const;
export type PortfolioFilter = (typeof portfolioFilters)[number];

export const isPortfolioFilter = (v: string): v is PortfolioFilter =>
  portfolioFilters.some((id) => id === v);
