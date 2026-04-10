import { getOrdersWithItems, getOrderFinancials } from "../../../../lib/db/orders";
import OrderTableClient from "./OrderTableClient";

export default async function AdminOrdersPage() {
  const [orders, financials] = await Promise.all([
    getOrdersWithItems(),
    getOrderFinancials(),
  ]);

  const formatCurrency = (amount: number) =>
    `$${(amount / 100).toFixed(2)}`;

  return (
    <main className="flex flex-col gap-12">
      {/* Page header */}
      <div>
        <p className="mb-3 font-montserrat text-[0.6rem] uppercase tracking-[0.45em] text-white/35">
          Orders &amp; Payments
        </p>
        <h1 className="font-cormorant text-5xl font-light leading-tight text-white">
          Orders &amp; Payments
        </h1>
        <p className="mt-3 max-w-xl font-montserrat text-sm text-white/45">
          Track purchases, shipment status, and refunds tied to Stripe checkout.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-px bg-white/[0.07] lg:grid-cols-4">
        {[
          { label: "Total orders", value: orders.length },
          { label: "Total revenue", value: formatCurrency(financials.totalRevenue) },
          { label: "Total refunded", value: formatCurrency(financials.totalRefunds) },
          { label: "Net revenue", value: formatCurrency(financials.netRevenue) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col gap-3 bg-zinc-950 p-6"
          >
            <p className="font-montserrat text-[0.6rem] uppercase tracking-[0.4em] text-white/40">
              {label}
            </p>
            <p className="font-cormorant text-4xl font-light text-white">{value}</p>
          </div>
        ))}
      </div>

      <OrderTableClient initialOrders={orders} />
    </main>
  );
}
