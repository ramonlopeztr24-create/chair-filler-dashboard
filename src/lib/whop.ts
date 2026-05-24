const API_KEY = process.env.WHOP_API_KEY || "";
const BASE_V5 = "https://api.whop.com/api/v5/company";

const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

async function whopFetch(path: string) {
  const res = await fetch(`${BASE_V5}${path}`, { headers, cache: "no-store" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Whop API error (${res.status}): ${text}`);
  }
  return res.json();
}

export async function getCompany() {
  const res = await fetch(`${BASE_V5}`, { headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Whop company error (${res.status})`);
  return res.json();
}

export async function getProducts() {
  return whopFetch("/products");
}

export async function getMemberships() {
  return whopFetch("/memberships");
}

export async function getPayments() {
  return whopFetch("/payments");
}

export async function getPlans() {
  return whopFetch("/plans");
}

export async function getDashboardData() {
  const [company, products, memberships, payments] = await Promise.all([
    getCompany().catch(() => null),
    getProducts().catch(() => ({ data: [] })),
    getMemberships().catch(() => ({ data: [], pagination: { total_count: 0 } })),
    getPayments().catch(() => ({ data: [], pagination: { total_count: 0 } })),
  ]);

  const activeMemberships = memberships.data?.filter(
    (m: { status: string }) => m.status === "active" || m.status === "completed"
  ) || [];

  const totalRevenue = payments.data?.reduce(
    (sum: number, p: { final_amount: number }) => sum + (p.final_amount || 0), 0
  ) || 0;

  return {
    company: company ? { id: company.id, name: company.title } : null,
    products: products.data || [],
    memberships: {
      total: memberships.pagination?.total_count || 0,
      active: activeMemberships.length,
      list: memberships.data || [],
    },
    payments: {
      total: payments.pagination?.total_count || 0,
      revenue: totalRevenue,
      list: payments.data || [],
    },
  };
}
